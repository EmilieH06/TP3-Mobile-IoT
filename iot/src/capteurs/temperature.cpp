#include "capteurs/temperature.h"

#include <DHT.h>

static const int DHT_PIN = 4;
static const int DHT_TYPE = DHT22;
static DHT dht(DHT_PIN, DHT_TYPE);

void initialiserDHT() {
  dht.begin();
}

bool lireDHT(float& temperature, float& humidite) {
  humidite = dht.readHumidity();
  temperature = dht.readTemperature();

  if (isnan(humidite) || isnan(temperature)) {
    return false;
  }
  return true;
}
