import { Module } from '@nestjs/common';
import { WeatherController } from './weather.controller';
import { WeatherService } from './weather.service';
import { MongooseModule } from '@nestjs/mongoose';
import {
  WeatherCheck,
  WeatherCheckSchema,
} from './schemas/weather-check.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: WeatherCheck.name, schema: WeatherCheckSchema },
    ]),
  ],
  controllers: [WeatherController],
  providers: [WeatherService],
})
export class WeatherModule {}
