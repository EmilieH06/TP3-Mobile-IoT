#include "capteurs/surveillance.h"

#include <Arduino.h>
#include <time.h>

#include "capteurs/temperature.h"
#include "coffre/coffre.h"
#include "coffre/dels.h"
#include "reseau/journal.h"

static const unsigned int INTERVALLE_MESURE = 60000;
static const unsigned int INTERVALLE_REESSAI_CONFIGURATION = 5000;
static const int BROCHE_PIR = 34;
static const unsigned int DELAI_STABILISATION_PIR = 60000;
static const unsigned int INTERVALLE_CLIGNOTEMENT = 150;
static const int NOMBRE_CLIGNOTEMENTS = 10;
static unsigned long derniereMesure = 0;
static unsigned long derniereTentativeConfiguration = 0;
static unsigned long debutStabilisationPIR = 0;
static unsigned long derniereBascule = 0;
static int dernierEtatPIR = LOW;
static int nombreClignotements = 0;
static ConfigurationCoffre configuration;
static bool limitesConnues = false;
static bool configurationAReessayer = false;
static bool alerteTemperature = false;
static bool sequenceMouvement = false;
static bool del2Allumee = false;

static void gererMouvement() {
  int etatPIR = digitalRead(BROCHE_PIR);
  bool nouveauMouvement = etatPIR == HIGH && dernierEtatPIR == LOW;
  dernierEtatPIR = etatPIR;

  unsigned long maintenant = millis();
  if (!sequenceMouvement &&
      maintenant - debutStabilisationPIR >= DELAI_STABILISATION_PIR &&
      nouveauMouvement && coffreEstFerme()) {
    sequenceMouvement = true;
    nombreClignotements = 0;
    del2Allumee = true;
    afficherDel2(del2Allumee);
    journaliserEvenement("MOUVEMENT", time(nullptr));  // https://en.cppreference.com/w/c/chrono/time
    derniereBascule = millis();
  }
}

static void gererDel2() {
  unsigned long maintenant = millis();
  if ((sequenceMouvement || alerteTemperature) &&
      maintenant - derniereBascule >= INTERVALLE_CLIGNOTEMENT) {
    derniereBascule = maintenant;
    del2Allumee = !del2Allumee;

    if (sequenceMouvement && del2Allumee) {
      nombreClignotements++;
      if (nombreClignotements >= NOMBRE_CLIGNOTEMENTS) {
        sequenceMouvement = false;
      }
    }
  }

  if (sequenceMouvement || alerteTemperature) {
    afficherDel2(del2Allumee);
  } else {
    afficherDel2(coffreEstFerme());
  }
}

static void lireConfiguration() {
  StatutConfiguration resultat = actualiserConfigurationCoffre(configuration);
  derniereTentativeConfiguration = millis();
  configurationAReessayer = resultat == CONFIGURATION_ERREUR;
  if (resultat == CONFIGURATION_TROUVEE) {
    limitesConnues = true;
  }
}

static void mesurerTemperature() {
  lireConfiguration();

  float temperature = 0.0f;
  float humidite = 0.0f;
  if (!lireDHT(temperature, humidite)) {
    Serial.println("Erreur de lecture du capteur DHT22.");
    return;
  }

  time_t heure = time(nullptr);  // https://en.cppreference.com/w/c/chrono/time
  if (heure <= 0) {
    Serial.println("Mesure non envoyee : heure NTP indisponible.");
  } else {
    envoyerMesure(temperature, heure);
  }

  if (limitesConnues) {
    bool horsLimites = temperature < configuration.tempMin ||
                       temperature > configuration.tempMax;
    if (horsLimites && !alerteTemperature) {
      Serial.println("Alerte : temperature hors limites.");
      journaliserEvenement("TEMP_ALERTE", heure);
      if (!sequenceMouvement) {
        del2Allumee = true;
        derniereBascule = millis();
      }
    } else if (!horsLimites && alerteTemperature) {
      Serial.println("Temperature revenue dans les limites.");
    }
    alerteTemperature = horsLimites;
  }
}

void initialiserSurveillance() {
  initialiserDHT();
  pinMode(BROCHE_PIR, INPUT);
  dernierEtatPIR = digitalRead(BROCHE_PIR);
  debutStabilisationPIR = millis();
  lireConfiguration();
  derniereMesure = millis();
}

void gererSurveillance() {
  gererMouvement();

  unsigned long maintenant = millis();
  if (maintenant - derniereMesure >= INTERVALLE_MESURE) {
    derniereMesure = maintenant;
    mesurerTemperature();
  } else if (configurationAReessayer &&
             maintenant - derniereTentativeConfiguration >= INTERVALLE_REESSAI_CONFIGURATION) {
    lireConfiguration();
  }
  gererDel2();
}
