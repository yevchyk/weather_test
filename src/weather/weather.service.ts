import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  WeatherCheck,
  WeatherCheckDocument,
} from './schemas/weather-check.schema';

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(WeatherCheck.name)
    private readonly weatherCheckModel: Model<WeatherCheckDocument>,
  ) {}
}
