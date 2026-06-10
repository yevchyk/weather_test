import { HydratedDocument } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type WeatherCheckDocument = HydratedDocument<WeatherCheck>;

@Schema({ collection: 'weather_checks' })
export class WeatherCheck {
  @Prop({ required: true, index: true })
  city: string;

  @Prop({ required: true })
  country: string;

  @Prop({ required: true })
  latitude: number;

  @Prop({ required: true })
  longitude: number;

  @Prop({ required: true })
  temperature: number;

  @Prop({ required: true })
  windSpeed: number;

  @Prop({ required: true })
  weatherCode: number;

  @Prop({ default: () => new Date() })
  checkedAt: Date;
}

export const WeatherCheckSchema = SchemaFactory.createForClass(WeatherCheck);
