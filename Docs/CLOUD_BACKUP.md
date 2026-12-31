# One-tap cloud backup

Requested by Jack on 2026-12-30 for the version after 3.0.3. One tap saves to the person's own iCloud (iPhone) or Google Drive (Android). Restore shows a list of dated backups. There is no automatic saving. Saving and restoring a file by hand still works.

## How it behaves

- Each tap adds one dated file. The app never deletes old backups.
- Restore asks first, saves a copy of the current records to the cloud, then replaces them. If that copy fails, nothing is replaced. An empty app skips the copy.
- Backup and restore stay available after the trial ends.
- The file has the same content as the hand-saved JSON backup. The app does not add a password or its own encryption.
- iPhone: files go in the app's private iCloud container (`app-ios/modules/protip-cloud`). The app waits up to 15 seconds for the upload, then says it is still waiting.
- Android: files go in the hidden app folder of Google Drive (`app/modules/protip-cloud`, scope `drive.appdata`). The app cannot see any other Drive file. Disconnecting ProTip365 inside Google Drive deletes that folder.

## Setup before a build can work

Apple, team 2VNLA63QB4, done 2026-12-30 and checked in the developer account:

1. The iCloud container `iCloud.com.protip365.monthly` ("ProTip365 Backups") exists. Apple does not allow deleting containers.
2. iCloud is on for the app ID `com.protip365.monthly` with only that container. Apple warned that this invalidates the app's existing provisioning profiles, so any new build, including a rebuild of 3.0.3, needs a new profile.

Google Cloud, project `protip365dom` (Jack's choice), done 2026-12-30 and checked in the console, not yet tested on a phone:

1. Google Drive API is on.
2. Branding: name ProTip365, support email `defacto365@gmail.com`, home page, privacy and terms links, authorized domain `protip365.com`. No logo, because a logo needs a Google review.
3. Audience: External, status "In production". Data access: only `.../auth/drive.appdata` (non-sensitive). Google shows that no verification is required for data access.
4. Two Android clients for `com.defacto365.protip365`: "Google Play" (Play app signing key, SHA-1 `7A:2B:33:E3:0C:1B:8A:BF:66:1E:5E:14:23:38:61:59:91:D7:72:36`) and "test builds" (the old upload key, replaced on 2026-12-30). Apps from Google Play use the first client. A build installed directly, signed with the new upload key (SHA-1 `DC:D5:09:B0:B4:79:82:AB:0A:06:69:C9:5E:89:2E:91:B4:00:01:9B`) or a debug key, needs its own client.
5. Optional, not done: verify branding. Until then Google does not show the app name on its consent screen.

No client ID or key goes in the code.

## Store privacy answers

Recheck both forms before submission. Google's Data safety help page has an entry for apps that upload straight to the user's own Drive. Apple defines "collect" as sending data off the device so that the developer or its partners can access it. DeFacto365 cannot open these backups.

## Wording, approved by Jack on 2026-12-30

The pages are ready in pull request 32. Do not publish before the version is live. The privacy policy, terms and support pages all say records are kept only on the device, in three languages. The support and privacy pages also describe older `.pt365` backups.

English:

> **Cloud backup.** Your records stay on your device unless you tap "Back up my data". The app then saves a copy to your own iCloud (iPhone) or to a private ProTip365 folder in your own Google Drive (Android). It happens only when you tap, or just before you restore a backup, to keep a copy of your current records. The copy contains your employers, shifts, tips, sales, wages, notes and settings. DeFacto365 does not receive it and cannot open it. Apple or Google stores it under their own terms. The file is not protected by a separate password. On Android, ProTip365 asks Google only for access to its own folder and uses it only to save, list and restore your backups. ProTip365's use of information received from Google APIs follows the Google API Services User Data Policy, including the Limited Use requirements. Erasing records in the app does not delete cloud backups. You can delete them in your iCloud storage settings, or in Google Drive under Settings, Manage apps.

French:

> **Sauvegarde infonuagique.** Vos données restent sur votre appareil, sauf si vous touchez « Sauvegarder mes données ». L'application enregistre alors une copie dans votre propre iCloud (iPhone) ou dans un dossier ProTip365 privé de votre propre Google Drive (Android). Cela se produit seulement quand vous touchez le bouton, ou juste avant une restauration, pour garder une copie de vos données actuelles. La copie contient vos employeurs, quarts, pourboires, ventes, salaires, notes et réglages. DeFacto365 ne la reçoit pas et ne peut pas l'ouvrir. Apple ou Google la conserve selon ses propres conditions. Le fichier n'est pas protégé par un mot de passe distinct. Sur Android, ProTip365 demande à Google l'accès à son propre dossier seulement et l'utilise uniquement pour enregistrer, afficher et restaurer vos sauvegardes. L'utilisation par ProTip365 des renseignements reçus des API Google respecte la Google API Services User Data Policy, y compris les exigences d'utilisation limitée. Effacer vos données dans l'application ne supprime pas les sauvegardes infonuagiques. Vous pouvez les supprimer dans les réglages de stockage iCloud, ou dans Google Drive sous Paramètres, Gérer les applications.

Spanish:

> **Copia en la nube.** Tus registros permanecen en tu dispositivo, salvo que toques «Crear copia de seguridad». Entonces la aplicación guarda una copia en tu propio iCloud (iPhone) o en una carpeta privada de ProTip365 en tu propio Google Drive (Android). Solo ocurre cuando tocas el botón, o justo antes de restaurar, para conservar una copia de tus registros actuales. La copia contiene tus empleadores, turnos, propinas, ventas, salarios, notas y ajustes. DeFacto365 no la recibe ni puede abrirla. Apple o Google la conserva según sus propias condiciones. El archivo no está protegido con una contraseña aparte. En Android, ProTip365 solo pide a Google acceso a su propia carpeta y la usa únicamente para guardar, mostrar y restaurar tus copias. El uso que ProTip365 hace de la información recibida de las API de Google cumple la Google API Services User Data Policy, incluidos los requisitos de uso limitado. Borrar los registros en la aplicación no elimina las copias en la nube. Puedes eliminarlas en los ajustes de almacenamiento de iCloud o en Google Drive, en Configuración, Gestionar aplicaciones.

## Must be tested on real phones

Jack backed up and restored on a real iPhone with 3.1.0 (7) on 2026-12-30. The cases below were not reported.

- iPhone: back up, delete the app, reinstall, restore. Repeat on a second iPhone with the same Apple Account, with iCloud Drive off, and in airplane mode.
- Android: first Google consent, second backup without a prompt, another account, restore on a second phone, airplane mode.
- Both: upgrade from the live version with existing records and a purchase, then restore an old backup file.
