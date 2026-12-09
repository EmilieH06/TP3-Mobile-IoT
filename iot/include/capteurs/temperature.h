#pragma once

#include <Arduino.h>

void initialiserDHT();
bool lireDHT(float& temperature, float& humidite);
