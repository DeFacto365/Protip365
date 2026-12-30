import React from 'react';
import {Alert, View} from 'react-native';
import * as Linking from 'expo-linking';
import {Button, Txt} from './ui';

export function SuggestionButton({language}: {language: 'en' | 'fr' | 'es'}) {
  const fr = language === 'fr';
  const es = language === 'es';
  const openMail = async () => {
    const subject = fr ? 'Suggestion pour ProTip365' : es ? 'Sugerencia para ProTip365' : 'ProTip365 suggestion';
    try {
      await Linking.openURL(`mailto:info@protip365.com?subject=${encodeURIComponent(subject)}`);
    } catch {
      Alert.alert(
        fr ? 'Impossible d’ouvrir le courriel' : es ? 'No se pudo abrir el correo' : 'Could not open your mail app',
        fr
          ? 'Configure une application de courriel ou écris-nous à info@protip365.com.'
          : es ? 'Configura una aplicación de correo o escríbenos a info@protip365.com.' : 'Set up a mail app or email us at info@protip365.com.',
      );
    }
  };
  return <View style={{gap: 8}}>
    <Button secondary label={es ? "Sugerencia" : "Suggestion"} onPress={() => void openMail()} />
    <Txt kind="small">{fr
      ? 'Une idée de fonctionnalité ? Envoie-nous un courriel.'
      : es ? '¿Tienes una idea? Envíanos un correo.' : 'Have a feature idea? Send us an email.'}</Txt>
  </View>;
}
