# Coffre-fort connecté

Ce prototype utilise un ESP32 et deux boutons pour ouvrir le coffre avec un code à quatre chiffres, fermer le coffre et le rouvrir. Les codes erronés, les fermetures, les ouvertures, les températures, les mouvements et les badges inconnus ou refusés sont horodatés dans Firestore.

## Lien Github
[Lien vers notre projet GitHub](https://github.com/EmilieH06/TP3-Mobile-IoT)

## Membres de l'équipe
- Émilie Hamel
- David Alexandre Mambe Ntam

## Broches utilisées

| Composant | Broche de l'ESP32 |
| --- | --- |
| Bouton A | GPIO 32 |
| Bouton B | GPIO 33 |
| Afficheur TM1637 | GPIO 18 (CLK), GPIO 19 (DIO) |
| Matrice 8×8 | GPIO 13 (DIN) |
| Servomoteur | GPIO 25 (signal) |
| DEL 1 (Ouvert) | GPIO 23 |
| DEL 2 (Fermé / Alerte) | GPIO 26 |
| DEL 3 (Jumelé) | GPIO 27 |
| Détecteur de mouvement (PIR) | GPIO 34 (OUT) |
| Capteur de température | GPIO 4 (DATA / signal) |
| Lecteur NFC PN532 (I2C) | GPIO 21 (SDA), GPIO 22 (SCL) |

## Bibliothèques nécessaires

- TM1637 (smougenot)
- Adafruit NeoMatrix
- ESP32Servo
- Firebase Arduino Client Library for ESP8266 and ESP32 (mobizt)
- Adafruit PN532
- DHT sensor library

## Configuration Firebase

### .env
EXPO_PUBLIC_FIREBASE_API_KEY="clé-api"  
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN="domaine"  
EXPO_PUBLIC_FIREBASE_PROJECT_ID="id-projet"  
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET="bucket"  
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="senderId"  
EXPO_PUBLIC_FIREBASE_APP_ID="appId"  

### secret.h
#define WIFI_SSID "SSID"  
#define WIFI_PASSWORD "motDePasse"  
#define FIREBASE_API_KEY "clé-api"  
#define FIREBASE_PROJECT_ID "id-projet"  
#define COFFRE_ID "id-coffre"  

## Lancement du projet

### Mobile
```powershell
cd mobile
npx expo start
```

### IoT
```powershell
cd iot
```
ctrl+alt+b  
ctrl+alt+u  
