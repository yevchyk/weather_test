import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CheckWeatherDto {
  @ApiProperty({ example: 'Kyiv' })
  @IsString()
  @IsNotEmpty()
  city: string;
}
