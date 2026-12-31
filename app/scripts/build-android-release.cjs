// Local upload-key build (macOS). The password is read from the login keychain and passed only through the child environment.
const fs = require('fs'), path = require('path'), {spawnSync} = require('child_process');
const root = path.resolve(__dirname,'..'), env = {...process.env};
const keystore = env.PROTIP_UPLOAD_KEYSTORE, keychainItem = 'ProTip365 Android upload key 2026-12';
if (!keystore || !env.JAVA_HOME) throw Error('Set PROTIP_UPLOAD_KEYSTORE to the upload keystore outside the repository, and JAVA_HOME to JDK 17 or 21.');
const lookup = spawnSync('/usr/bin/security',['find-generic-password','-a','protip365-upload','-s',keychainItem,'-w'],{encoding:'utf8'});
const password = lookup.status === 0 ? lookup.stdout.trim() : '';
if (!password) throw Error(`Could not read "${keychainItem}" from the login keychain. Unlock the keychain and try again.`);
Object.assign(env,{PROTIP_STORE_FILE:path.resolve(keystore),PROTIP_STORE_PASSWORD:password,PROTIP_KEY_ALIAS:'protip365-upload',PROTIP_KEY_PASSWORD:password});
function run(cmd,args,cwd=root){const p=spawnSync(cmd,args,{cwd,env,stdio:'inherit'}); if(p.status!==0)throw Error(`${cmd} failed (${p.status})`);}
if (process.argv.includes('--reuse-native')) {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo;
  const generated = fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8');
  if (!generated.includes(`applicationId '${config.android.package}'`) || !generated.includes(`versionCode ${config.android.versionCode}`)) throw Error('Native package/version differs from app.json; run without --reuse-native.');
} else run('npx',['expo','prebuild','--platform','android','--no-install']);
const gradlePath=path.join(root,'android/app/build.gradle');let gradle=fs.readFileSync(gradlePath,'utf8');
const sign=`upload {\n            storeFile System.getenv('PROTIP_STORE_FILE') ? file(System.getenv('PROTIP_STORE_FILE')) : null\n            storePassword System.getenv('PROTIP_STORE_PASSWORD')\n            keyAlias System.getenv('PROTIP_KEY_ALIAS')\n            keyPassword System.getenv('PROTIP_KEY_PASSWORD')\n        }`;
if (gradle.includes("System.getenv('PROTIP_STORE_FILE')") && gradle.includes('signingConfig signingConfigs.upload')) {
  // Migrate older generated projects so IDE sync works without upload credentials.
  gradle = gradle.replace("storeFile file(System.getenv('PROTIP_STORE_FILE'))", "storeFile System.getenv('PROTIP_STORE_FILE') ? file(System.getenv('PROTIP_STORE_FILE')) : null");
  fs.writeFileSync(gradlePath, gradle);
} else {
if (!gradle.includes('signingConfigs {') || !/release\s*\{[\s\S]*?signingConfig signingConfigs\.debug/.test(gradle)) throw Error('Unexpected generated signing configuration.');
gradle=gradle.replace('signingConfigs {',`signingConfigs {\n        ${sign}`).replace(/(release\s*\{[\s\S]*?signingConfig signingConfigs\.)debug/,'$1upload');fs.writeFileSync(gradlePath,gradle);
}
// Single-use Gradle process, so no idle daemon keeps the password in its environment.
run('./gradlew',['bundleRelease','--no-daemon','--max-workers=2','-Dorg.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1536m'],path.join(root,'android'));
const artifact=path.join(root,'android/app/build/outputs/bundle/release/app-release.aab');
run(path.join(env.JAVA_HOME,'bin/jarsigner'),['-verify',artifact]);
const cert=spawnSync(path.join(env.JAVA_HOME,'bin/keytool'),['-printcert','-jarfile',artifact],{env,encoding:'utf8'});
const fingerprint='0E:36:1B:99:9C:9D:52:A8:60:F8:1B:A0:A7:58:BC:9E:94:22:33:0E:6B:15:D5:42:C8:C7:5E:57:0B:4F:04:9B';
if(cert.status!==0 || !cert.stdout.includes(fingerprint)) throw Error('Built AAB does not match the registered upload certificate.');
console.log('Signed Android bundle verified against the registered upload certificate:', artifact);
