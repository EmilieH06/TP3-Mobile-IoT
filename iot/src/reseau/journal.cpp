#include "reseau/journal.h"

#include <Arduino.h>
#include <Firebase_ESP_Client.h>
#include <WiFi.h>
#include <math.h>
#include "addons/TokenHelper.h"
#include "addons/RTDBHelper.h"

#include "secrets.h"

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;
bool firebaseInitialise = false;

void initialiserFirebase() {
  if (firebaseInitialise) {
    return;
  }
  if (!FIREBASE_API_KEY[0] || !FIREBASE_PROJECT_ID[0] || !COFFRE_ID[0]) {
    Serial.println("Configure Firestore dans include/secrets.h.");
    return;
  }
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Connexion Firebase impossible sans Wi-Fi.");
    return;
  }

  config.api_key = FIREBASE_API_KEY;
  config.token_status_callback = tokenStatusCallback;
  auth.user.email = "";
  auth.user.password = "";
  if (!Firebase.signUp(&config, &auth, "", "")) {
    Serial.printf("Erreur Firebase : %s\n", config.signer.signupError.message.c_str());
    return;
  }
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  firebaseInitialise = true;
  Serial.println("Authentification Firebase initialisee.");
}

void gererFirebase() {
  static unsigned long derniereTentative = millis();
  const unsigned long INTERVALLE_REESSAI = 10000UL;

  if (!firebaseInitialise && WiFi.status() == WL_CONNECTED &&
      millis() - derniereTentative >= INTERVALLE_REESSAI) {
    initialiserFirebase();
    derniereTentative = millis();
  }
}

bool firebaseEstPret() {
  return firebaseInitialise;
}

// https://en.cppreference.com/w/c/chrono/gmtime
// https://en.cppreference.com/w/c/chrono/strftime
static bool formaterHorodatageUtc(time_t heure, char* horodatage, size_t taille) {
  struct tm heureUtc;
  return heure > 0 && gmtime_r(&heure, &heureUtc) &&
         strftime(horodatage, taille, "%Y-%m-%dT%H:%M:%SZ", &heureUtc);
}

// https://github.com/mobizt/Firebase-ESP-Client/blob/main/examples/Firestore/GetDocument/GetDocument.ino
// https://github.com/mobizt/FirebaseJson
// https://firebase.google.com/docs/firestore/reference/rest/v1/Value
StatutConfiguration recupererConfigurationCoffre(ConfigurationCoffre& configuration) {
  if (!firebaseEstPret()) {
    Serial.println("Configuration non lue : Firebase indisponible.");
    return CONFIGURATION_ERREUR;
  }

  String chemin = String("coffres/") + COFFRE_ID;

  if (!Firebase.Firestore.getDocument(&fbdo, FIREBASE_PROJECT_ID, "", chemin.c_str(), "")) {
    if (fbdo.httpCode() == 404) {
      Serial.println("Coffre non enregistre : document Firestore absent.");
      return CONFIGURATION_ABSENTE;
    }
    Serial.println("Lecture de la configuration impossible : " + fbdo.errorReason());
    return CONFIGURATION_ERREUR;
  }

  FirebaseJson document;
  document.setJsonData(fbdo.payload());

  FirebaseJsonData resultat;

  if (!document.get(resultat, "fields/code/stringValue") || resultat.stringValue.length() != 4) {
    Serial.println("Configuration invalide : le code doit contenir quatre chiffres.");
    return CONFIGURATION_ERREUR;
  }
  String code = resultat.stringValue;
  for (size_t i = 0; i < code.length(); i++) {
    if (code[i] < '0' || code[i] > '9') {
      Serial.println("Configuration invalide : le code doit contenir quatre chiffres.");
      return CONFIGURATION_ERREUR;
    }
  }

  ConfigurationCoffre nouvelleConfiguration;
  // https://github.com/espressif/arduino-esp32/blob/master/cores/esp32/WString.cpp
  nouvelleConfiguration.code = code.toInt();
  if (!document.get(resultat, "fields/tempMin/doubleValue") &&
      !document.get(resultat, "fields/tempMin/integerValue")) {
    Serial.println("Configuration invalide : tempMin manquante.");
    return CONFIGURATION_ERREUR;
  }
  nouvelleConfiguration.tempMin = resultat.to<double>();
  if (!document.get(resultat, "fields/tempMax/doubleValue") &&
      !document.get(resultat, "fields/tempMax/integerValue")) {
    Serial.println("Configuration invalide : tempMax manquante.");
    return CONFIGURATION_ERREUR;
  }
  nouvelleConfiguration.tempMax = resultat.to<double>();
  // https://en.cppreference.com/w/c/numeric/math/isfinite
  if (!isfinite(nouvelleConfiguration.tempMin) || !isfinite(nouvelleConfiguration.tempMax) ||
      nouvelleConfiguration.tempMin >= nouvelleConfiguration.tempMax) {
    Serial.println("Configuration invalide : limites de temperature incoherentes.");
    return CONFIGURATION_ERREUR;
  }
  configuration = nouvelleConfiguration;
  return CONFIGURATION_TROUVEE;
}

bool envoyerMesure(float temperature, time_t heure) {
  if (!firebaseEstPret()) {
    Serial.println("Mesure non envoyee : Firebase indisponible.");
    return false;
  }
  if (!isfinite(temperature) || heure <= 0) {
    Serial.println("Mesure non envoyee : temperature ou horodatage invalide.");
    return false;
  }

  char horodatage[21];
  if (!formaterHorodatageUtc(heure, horodatage, sizeof(horodatage))) {
    Serial.println("Mesure non envoyee : horodatage invalide.");
    return false;
  }

  FirebaseJson document;
  document.set("fields/coffre/stringValue", COFFRE_ID);
  document.set("fields/temperature/doubleValue", temperature);
  document.set("fields/horodatage/timestampValue", horodatage);

  // https://firebase.google.com/docs/firestore/reference/rest/v1/projects.databases.documents/createDocument
  if (Firebase.Firestore.createDocument(&fbdo, FIREBASE_PROJECT_ID, "",
                                        "mesures", document.raw())) {
    Serial.println("Mesure de temperature envoyee.");
    return true;
  }

  Serial.print("Ecriture de la mesure impossible : ");
  Serial.println(fbdo.errorReason());
  return false;
}

bool recupererCodeCoffre(int& code) {
  ConfigurationCoffre configuration;
  if (recupererConfigurationCoffre(configuration) != CONFIGURATION_TROUVEE) {
    return false;
  }
  code = configuration.code;
  return true;
}

StatutBadge verifierExistenceBadge(const char* uid) {
  String chemin = String("badges/") + uid;

  if (Firebase.Firestore.getDocument(&fbdo, FIREBASE_PROJECT_ID, "", chemin.c_str(), "")) {
    FirebaseJson query;
    query.setJsonData(fbdo.payload());

    //https://github.com/mobizt/FirebaseJson
    FirebaseJsonData resultat;

    if (!query.get(resultat, "fields/actif/booleanValue")) {
      return BADGE_REFUSE;
    }
    bool actif = resultat.boolValue;

    if (!query.get(resultat, "fields/coffres/arrayValue/values")) {
      return BADGE_REFUSE;
    }
    bool coffreAutorise = false;

    //https://github.com/mobizt/Firebase-ESP-Client/blob/main/examples/Firestore/DataQuery/DataQuery.ino
    FirebaseJsonArray coffres;
    resultat.getArray(coffres);

    for (size_t i = 0; i < coffres.size(); i++) {
      //https://github.com/mobizt/FirebaseJson
      FirebaseJsonData element;

      if (coffres.get(element, i)) {
        FirebaseJson valeur;
        valeur.setJsonData(element.stringValue);

        FirebaseJsonData coffre;

        if (valeur.get(coffre, "stringValue")) {
          if (coffre.stringValue == String(COFFRE_ID)) {
            coffreAutorise = true;
            break;
          }
        }
      }
    }
    if (!actif || !coffreAutorise) {
      return BADGE_REFUSE;
    }
    return BADGE_TROUVE;
  }

  if (fbdo.httpCode() == 404) {
    return BADGE_INCONNU;
  }

  Serial.println("Erreur Firestore : " + fbdo.errorReason());
  return BADGE_ERREUR;
}

void journaliserEvenement(const char* type, time_t heure, const char* uidBadge) {
  if (!firebaseInitialise || heure <= 0) {
    Serial.println("Evenement non envoye : Firebase ou heure NTP indisponible.");
    return;
  }

  char horodatage[21];
  if (!formaterHorodatageUtc(heure, horodatage, sizeof(horodatage))) {
    Serial.println("Evenement non envoye : horodatage invalide.");
    return;
  }

  FirebaseJson document;
  document.set("fields/type/stringValue", type);
  document.set("fields/horodatage/timestampValue", horodatage);
  document.set("fields/coffre/stringValue", COFFRE_ID);

  if (uidBadge != nullptr) {
    document.set("fields/badge/stringValue", uidBadge);
  }

  // https://firebase.google.com/docs/firestore/reference/rest/v1/projects.databases.documents/createDocument
  if (Firebase.Firestore.createDocument(&fbdo, FIREBASE_PROJECT_ID, "",
                                        "evenements", document.raw())) {
    Serial.printf("Evenement %s envoye.\n", type);
  } else {
    Serial.print("Ecriture Firestore impossible : ");
    Serial.println(fbdo.errorReason());
  }
}
