#include "capteurs/surveillance.h"

#include <Arduino.h>
#include <time.h>

#include "capteurs/temperature.h"
#include "coffre/coffre.h"
#include "reseau/journal.h"

static const unsigned long INTERVALLE_MESURE = 60000UL;
static unsigned long derniereMesure = 0;

void initialiserSurveillance() {
  initialiserDHT();
  derniereMesure = millis();
}

void gererSurveillance() {
  unsigned long maintenant = millis();
  if (maintenant - derniereMesure < INTERVALLE_MESURE) {
    return;
  }
  derniereMesure = maintenant;

  actualiserConfigurationCoffre();

  float temperature = 0.0f;
  float humidite = 0.0f;
  if (!lireDHT(temperature, humidite)) {
    Serial.println("Erreur de lecture du capteur DHT22.");
    return;
  }

  time_t heure = time(nullptr);
  if (heure <= 0) {
    Serial.println("Mesure non envoyee : heure NTP indisponible.");
    return;
  }

  envoyerMesure(temperature, heure);
}
