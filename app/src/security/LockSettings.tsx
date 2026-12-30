import {spanishLockText} from './spanish';
import React, {useEffect, useRef, useState} from 'react';
import {AppState, Keyboard, KeyboardAvoidingView, Platform, Modal, ScrollView, Text, TextInput, View} from 'react-native';
import {KeyboardDismissBar} from '../KeyboardDismissBar';
import {Button, C, Txt} from '../ui';
import {biometricAvailable, biometricName, authenticateBiometric, removePasscode, enablePasscode, getLockConfig, setBiometricEnabled, verifyPasscode, verifyRecoveryKey} from './appLock';

export function LockSettings({language}: {language: 'en' | 'fr' | 'es'}) {
  const mounted = useRef(true);
  useEffect(() => {mounted.current = true; return () => {mounted.current = false;};}, []);
  const fr = language === 'fr';
  const ios = Platform.OS === 'ios';
  const text = (en: string, french: string) => fr ? french : language === 'es' ? spanishLockText(en) : en;
  const [config, setConfig] = useState(getLockConfig);
  const [detectedName, setName] = useState("Face ID / Touch ID");
  const name = ios ? detectedName : text("Biometrics", "Biométrie");
  const [available, setAvailable] = useState(false);
  const [action, setAction] = useState<'setup' | 'change' | 'remove' | 'biometric' | null>(null);
  const [current, setCurrent] = useState(''), [recovery, setRecovery] = useState(false);
  const [code, setCode] = useState(''), [confirm, setConfirm] = useState('');
  const [key, setKey] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => {void biometricName(Platform.OS).then(n => {if (mounted.current) setName(ios ? n : text("Biometrics", "Biométrie"));}).catch(() => {}); void biometricAvailable().then(setAvailable).catch(() => setAvailable(false));}, [language]);
  const start = (value: typeof action) => {setCurrent(''); setCode(''); setConfirm(''); setError(''); setKey(''); setRecovery(false); setAction(value);};
  const save = async () => {
    if (busy) return;
    if ((action === 'setup' || action === 'change') && (!/^\d{6}$/.test(code) || code !== confirm)) {
      setError(text('Enter the same six-digit passcode twice.', 'Entre deux fois le même code à six chiffres.')); return;
    }
    setBusy(true); setError('');
    try {
      if (config.passcodeEnabled) {
        const result = await (recovery ? verifyRecoveryKey(current) : verifyPasscode(current));
        if (!result.ok) {setError(result.remainingSeconds ? text(`Try again in ${result.remainingSeconds} seconds.`, `Réessaie dans ${result.remainingSeconds} secondes.`) : text('Incorrect code.', 'Code incorrect.')); return;}
      }
      if (!config.passcodeEnabled && config.biometricEnabled && !(await authenticateBiometric(text('Unlock ProTip365', 'Déverrouiller ProTip365')))) {setError(text('Authentication cancelled.', 'Authentification annulée.')); return;}
      if (!mounted.current || AppState.currentState !== 'active') return;
      if (action === 'remove') {await removePasscode(); setAction(null);}
      else if (action === 'biometric') {
        const ok = await setBiometricEnabled(!config.biometricEnabled, text('Unlock ProTip365', 'Déverrouiller ProTip365'));
        if (!ok) {setError(text('Authentication was cancelled or unavailable. Settings are unchanged.', 'Authentification annulée ou indisponible. Les réglages sont inchangés.')); return;}
        setAction(null);
      } else {setKey(await enablePasscode(code)); setCode(''); setConfirm(''); setCurrent('');}
      setConfig(getLockConfig());
    } catch {setError(text('Could not update app lock. Please try again.', 'Impossible de modifier le verrouillage. Réessaie.'));}
    finally {setBusy(false);}
  };
  const input = (label: string, value: string, change: (value: string) => void, recoveryInput = false) => <View style={{gap: 8}}><Txt>{label}</Txt><TextInput returnKeyType="done" submitBehavior="blurAndSubmit" onSubmitEditing={Keyboard.dismiss} accessibilityLabel={label} value={value} onChangeText={change} secureTextEntry={!recoveryInput} keyboardType={recoveryInput ? 'default' : 'number-pad'} autoCapitalize="characters" autoCorrect={false} maxLength={recoveryInput ? 39 : 6} style={{borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 16, color: C.ink, fontSize: 18}} /></View>;
  return <View style={{gap: 12}}>
    <Txt kind="section">{text('App lock', 'Verrouillage de l’app')}</Txt>
    <Txt>{text(`Choose ${name}, an app passcode, or both.`, `Choisis ${name}, un code pour l’app, ou les deux.`)}</Txt>
    <Button secondary label={config.biometricEnabled ? text(`Turn off ${name}`, `Désactiver ${name}`) : text(`Enable ${name}`, `Activer ${name}`)} disabled={!available && !config.biometricEnabled} onPress={() => start('biometric')} />
    {!available && <Txt kind="small">{text(`Set up ${name} in your device settings first.`, `Configure ${name} dans les réglages de ton appareil.`)}</Txt>}
    <Txt kind="small">{text('No app passcode is required for this option. Your device passcode can be used if system authentication needs it.', 'Cette option ne nécessite aucun code pour l’app. Le code de ton appareil peut servir si l’authentification système le demande.')}</Txt>
    {!config.passcodeEnabled ? <Button secondary label={text('Set up passcode', 'Configurer un code')} onPress={() => start('setup')} /> : <>
      <Button secondary label={text('Change passcode', 'Modifier le code')} onPress={() => start('change')} />
      <Button secondary label={text('Remove passcode', 'Supprimer le code')} onPress={() => start('remove')} />
    </>}
    <Modal visible={action !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => {if (!busy && !key) setAction(null);}}>
      <KeyboardAvoidingView style={{flex:1}} behavior={ios ? "padding" : "height"}>
      <ScrollView keyboardDismissMode={ios ? "interactive" : "on-drag"} keyboardShouldPersistTaps="handled" contentContainerStyle={{padding: 28, paddingTop: 56, gap: 20, flexGrow: 1, backgroundColor: C.bg}}>
        <Txt kind="title">{key ? text('Save your recovery key', 'Conserve ta clé de récupération') : text('App lock', 'Verrouillage de l’app')}</Txt>
        {key ? <>
          <Txt>{text('Keep this key somewhere safe outside the app. It unlocks your records if you forget your passcode. We cannot recover it for you. Changing your passcode replaces your old recovery key.', 'Conserve cette clé en lieu sûr hors de l’app. Elle déverrouille tes données si tu oublies ton code. Nous ne pouvons pas la récupérer. Modifier ton code remplace ton ancienne clé.')}</Txt>
          <Text selectable accessibilityLabel={text('Recovery key', 'Clé de récupération')} style={{color: C.ink, fontSize: 22, padding: 16}}>{key}</Text>
          <Button label={text('I saved my recovery key', 'J’ai conservé ma clé')} onPress={() => {setKey(''); setAction(null);}} />
        </> : <>
          {config.passcodeEnabled && <>{input(recovery ? text('Recovery key', 'Clé de récupération') : text('Current passcode', 'Code actuel'), current, setCurrent, recovery)}<Button secondary label={recovery ? text('Use passcode', 'Utiliser le code') : text('Forgot passcode? Use recovery key', 'Code oublié ? Utiliser la clé')} onPress={() => {setRecovery(!recovery); setCurrent('');}} /></>}
          {(action === 'setup' || action === 'change') && <>{input(text('New six-digit passcode', 'Nouveau code à six chiffres'), code, setCode)}{input(text('Confirm passcode', 'Confirmer le code'), confirm, setConfirm)}</>}
          {action === 'remove' && <Txt>{text('Removing the app passcode keeps your other unlock option unchanged.', 'Supprimer le code de l’app ne change pas ton autre option de déverrouillage.')}</Txt>}
          {!!error && <Txt>{error}</Txt>}
          <Button label={text('Continue', 'Continuer')} disabled={busy} onPress={() => void save()} />
          <Button secondary label={text('Cancel', 'Annuler')} disabled={busy} onPress={() => setAction(null)} />
        </>}
      </ScrollView>
      <KeyboardDismissBar label={text("Done", "Terminé")} />
      </KeyboardAvoidingView>
    </Modal>
  </View>;
}
