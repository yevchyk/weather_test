import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CheckWeatherDto } from './dto/check-weather.dto';
import { WeatherService } from './weather.service';
import { HistoryQueryDto } from './dto/history-query.dto';

@ApiTags('weather')
@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post('check')
  check(@Body() dto: CheckWeatherDto) {
    return this.weatherService.checkWeather(dto.city);
  }

  @Get('history')
  history(@Query() query: HistoryQueryDto) {
    return this.weatherService.getHistory(query.city, query.limit);
  }

  @Get('stats/:city')
  stats(@Param('city') city: string) {
    return this.weatherService.getStats(city);
  }
}
