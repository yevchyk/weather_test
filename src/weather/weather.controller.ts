import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CheckWeatherDto } from './dto/check-weather.dto';
import { WeatherService } from './weather.service';

@ApiTags('weather')
@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post('check')
  check(@Body() dto: CheckWeatherDto) {
    return this.weatherService.checkWeather(dto.city);
  }
}
