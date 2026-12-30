import {getLanguage} from '../language';
import {text} from '../copy';
import React, {useEffect, useRef, useState} from 'react';
import {AppState, Keyboard, KeyboardAvoidingView, Platform, View, TextInput, ActivityIndicator} from 'react-native';
import {KeyboardDismissBar} from '../KeyboardDismissBar';
import {Button, Txt, C} from '../ui';
import {biometricName, getLockConfig, setDatabaseUnlocked, verifyPasscode, verifyRecoveryKey, authenticateBiometric, isBiometricAuthenticationActive} from './appLock';
import {closeForLock} from '../storage';
/** An inherited lock gates all record loading; backgrounding revokes storage access immediately. */
export function LockGate({children}: {children: React.ReactNode}) {
  const language = getLanguage();
  const tr = (en: string, fr: string, es: string) => language === 'fr' ? fr : language === 'es' ? es : en;
  const [ready, setReady] = useState(false), [checked, setChecked] = useState(false);
  const [secret, setSecret] = useState(''), [recovery, setRecovery] = useState(false), [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  const generation = useRef(0);
  const closing = useRef(Promise.resolve());
  const pendingBiometric = useRef<number | null>(null);
  const [name, setName] = useState(Platform.OS === "ios" ? "Face ID / Touch ID" : tr('Biometrics', 'Biométrie', 'Biometría'));
  const [passcodeEnabled, setPasscodeEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const unlock = () => {setDatabaseUnlocked(true); setSecret(''); setMessage(''); setReady(true);};
  useEffect(() => {
    void biometricName(Platform.OS).then(setName).catch(() => {});
    try {const config = getLockConfig(); setBiometricEnabled(config.biometricEnabled); setPasscodeEnabled(config.passcodeEnabled); if (!config.enabled) unlock(); setChecked(true);} catch {setMessage(tr("Unable to read the existing app lock. Retry after restarting.", "Impossible de lire le verrou existant. Redémarre et réessaie.", "No se pudo leer el bloqueo. Reinicia la aplicación e inténtalo de nuevo.")); setChecked(true);}
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        try {setBiometricEnabled(getLockConfig().biometricEnabled); setPasscodeEnabled(getLockConfig().passcodeEnabled); if (pendingBiometric.current === generation.current) {pendingBiometric.current = null; unlock();}} catch {setDatabaseUnlocked(false); setReady(false);}
      }
      if (state === 'background' || (state === 'inactive' && !isBiometricAuthenticationActive())) {
        generation.current += 1;
        pendingBiometric.current = null;
        try {if (getLockConfig().enabled) {setDatabaseUnlocked(false); setReady(false); setSecret(''); closing.current = closeForLock();}} catch {setDatabaseUnlocked(false); setReady(false);}
      }
    });
    return () => {subscription.remove(); setDatabaseUnlocked(false); void closeForLock();};
  }, []);
  if (ready) return <>{children}</>;
  if (!checked) return <ActivityIndicator />;
  const verify = async () => {
    const attempt = generation.current;
    setBusy(true);
    try {await closing.current; const result = await (recovery ? verifyRecoveryKey(secret) : verifyPasscode(secret));
      if (result.ok && attempt === generation.current && AppState.currentState === 'active') unlock(); else setMessage(result.remainingSeconds ? tr(`Try again in ${result.remainingSeconds}s`, `Réessaie dans ${result.remainingSeconds}s`, `Inténtalo de nuevo en ${result.remainingSeconds}s`) : tr("Incorrect code", "Code incorrect", "Código incorrecto"));
    } catch {setMessage(tr("Unable to unlock", "Impossible de déverrouiller", "No se pudo desbloquear"));} finally {setBusy(false);}
  };
  return <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS === "ios" ? "padding" : undefined}><View style={{flex: 1, justifyContent: 'center', padding: 28, gap: 20, backgroundColor: C.bg}}>
    <Txt kind="title">ProTip365</Txt>
    {passcodeEnabled && <><Txt>{tr("Enter your passcode", "Entre ton code", "Introduce tu código")}</Txt>
    <TextInput returnKeyType="done" submitBehavior="blurAndSubmit" onSubmitEditing={Keyboard.dismiss} accessibilityLabel={recovery ? tr("Recovery key", "Clé de récupération", "Clave de recuperación") : tr("Passcode", "Code", "Código")} secureTextEntry={!recovery} keyboardType={recovery ? 'default' : 'number-pad'} value={secret} onChangeText={setSecret} maxLength={recovery ? 39 : 6} style={{borderWidth: 1, padding: 16, fontSize: 20, color: C.ink}} />
    </>}
    {!!message && <View accessibilityLiveRegion="polite"><Txt>{message}</Txt></View>}
    {passcodeEnabled && <><Button label={tr("Unlock", "Déverrouiller", "Desbloquear")} disabled={busy} onPress={() => void verify()} />
    <Button secondary label={recovery ? tr("Use passcode", "Utiliser le code", "Usar código") : tr("Use recovery key", "Utiliser la clé de récupération", "Usar clave de recuperación")} onPress={() => {setRecovery(!recovery); setSecret(''); setMessage('');}} />
    </>}
    {biometricEnabled && <Button secondary label={name} disabled={busy} onPress={() => {const attempt = generation.current; setBusy(true); void closing.current.then(() => authenticateBiometric(tr("Unlock ProTip365", "Déverrouiller ProTip365", "Desbloquear ProTip365"))).then(ok => {if(ok && attempt === generation.current) {if (AppState.currentState === 'active') unlock(); else pendingBiometric.current = attempt;}}).catch(() => setMessage(tr("Unable to unlock", "Impossible de déverrouiller", "No se pudo desbloquear"))).finally(() => setBusy(false));}} />}
  </View><KeyboardDismissBar label={text("done", language)} /></KeyboardAvoidingView>;
}
