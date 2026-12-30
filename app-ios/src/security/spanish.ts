const strings: Record<string, string> = {
  "Biometrics": "Biometría",
  "Enter the same six-digit passcode twice.": "Introduce dos veces el mismo código de seis dígitos.",
  "Incorrect code.": "Código incorrecto.",
  "Unlock ProTip365": "Desbloquear ProTip365",
  "Authentication cancelled.": "Autenticación cancelada.",
  "Authentication was cancelled or unavailable. Settings are unchanged.": "Autenticación cancelada o no disponible. Los ajustes no han cambiado.",
  "Could not update app lock. Please try again.": "No se pudo actualizar el bloqueo. Inténtalo de nuevo.",
  "App lock": "Bloqueo de la aplicación",
  "No app passcode is required for this option. Your device passcode can be used if system authentication needs it.": "Esta opción no requiere un código de la aplicación. Se puede usar el código del dispositivo si la autenticación del sistema lo solicita.",
  "Set up passcode": "Configurar código",
  "Change passcode": "Cambiar código",
  "Remove passcode": "Eliminar código",
  "Save your recovery key": "Guarda tu clave de recuperación",
  "Keep this key somewhere safe outside the app. It unlocks your records if you forget your passcode. We cannot recover it for you. Changing your passcode replaces your old recovery key.": "Guarda esta clave en un lugar seguro fuera de la aplicación. Desbloquea tus datos si olvidas el código. No podemos recuperarla por ti. Cambiar el código reemplaza la clave anterior.",
  "Recovery key": "Clave de recuperación",
  "I saved my recovery key": "He guardado mi clave",
  "Current passcode": "Código actual",
  "Use passcode": "Usar código",
  "Forgot passcode? Use recovery key": "¿Olvidaste el código? Usa la clave de recuperación",
  "New six-digit passcode": "Nuevo código de seis dígitos",
  "Confirm passcode": "Confirmar código",
  "Removing the app passcode keeps your other unlock option unchanged.": "Eliminar el código de la aplicación no cambia la otra opción de desbloqueo.",
  "Continue": "Continuar",
  "Cancel": "Cancelar",
  "Done": "Listo"
};
export function spanishLockText(value: string): string {
  if (strings[value]) return strings[value];
  return value
    .replace(/^Try again in (\d+) seconds\.$/, 'Inténtalo de nuevo en $1 segundos.')
    .replace(/^Choose (.+), an app passcode, or both\.$/, 'Elige $1, un código de la aplicación o ambos.')
    .replace(/^Turn off (.+)$/, 'Desactivar $1')
    .replace(/^Enable (.+)$/, 'Activar $1')
    .replace(/^Set up (.+) in your device settings first\.$/, 'Primero configura $1 en los ajustes del dispositivo.');
}
