import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WeatherCheck,
  WeatherCheckDocument,
} from './schemas/weather-check.schema';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

interface GeoResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

interface CurrentWeather {
  temperature_2m: number;
  wind_speed_10m: number;
  weather_code: number;
}

interface StatsAggregation {
  _id: string;
  checksCount: number;
  averageTemperature: number;
  minTemperature: number;
  maxTemperature: number;
  averageWindSpeed: number;
}

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(WeatherCheck.name)
    private readonly weatherCheckModel: Model<WeatherCheckDocument>,
  ) {}

  async checkWeather(city: string) {
    const geo = await this.geocode(city);
    if (!geo) {
      throw new NotFoundException(`City "${city}" not found`);
    }

    const weather = await this.getCurrentWeather(geo.latitude, geo.longitude);

    const created = await this.weatherCheckModel.create({
      city: geo.name,
      country: geo.country,
      latitude: geo.latitude,
      longitude: geo.longitude,
      temperature: weather.temperature_2m,
      windSpeed: weather.wind_speed_10m,
      weatherCode: weather.weather_code,
    });

    return {
      city: created.city,
      country: created.country,
      latitude: created.latitude,
      longitude: created.longitude,
      temperature: created.temperature,
      windSpeed: created.windSpeed,
      weatherCode: created.weatherCode,
      checkedAt: created.checkedAt,
    };
  }

  async geocode(city: string): Promise<GeoResult | null> {
    const url = `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const res = await fetch(url);
    const data = (await res.json()) as { results?: GeoResult[] };
    return data.results?.[0] ?? null;
  }

  async getCurrentWeather(
    latitude: number,
    longitude: number,
  ): Promise<CurrentWeather> {
    const url = `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,weather_code`;
    const res = await fetch(url);
    const data = (await res.json()) as { current: CurrentWeather };
    return data.current;
  }

  async getHistory(city?: string, limit = 10) {
    const filter = city ? { city } : {};
    const docs = await this.weatherCheckModel
      .find(filter)
      .sort({ checkedAt: -1 })
      .limit(limit)
      .exec();

    return docs.map((doc) => ({
      id: String(doc._id),
      city: doc.city,
      country: doc.country,
      temperature: doc.temperature,
      windSpeed: doc.windSpeed,
      weatherCode: doc.weatherCode,
      checkedAt: doc.checkedAt,
    }));
  }

  async getStats(city: string) {
    const result = await this.weatherCheckModel.aggregate<StatsAggregation>([
      { $match: { city } },
      {
        $group: {
          _id: '$city',
          checksCount: { $sum: 1 },
          averageTemperature: { $avg: '$temperature' },
          minTemperature: { $min: '$temperature' },
          maxTemperature: { $max: '$temperature' },
          averageWindSpeed: { $avg: '$windSpeed' },
        },
      },
    ]);

    if (result.length === 0) {
      throw new NotFoundException(`No weather checks found for city "${city}"`);
    }

    const stats = result[0];
    return {
      city: stats._id,
      checksCount: stats.checksCount,
      averageTemperature: Number(stats.averageTemperature.toFixed(1)),
      minTemperature: stats.minTemperature,
      maxTemperature: stats.maxTemperature,
      averageWindSpeed: Number(stats.averageWindSpeed.toFixed(1)),
    };
  }
}
