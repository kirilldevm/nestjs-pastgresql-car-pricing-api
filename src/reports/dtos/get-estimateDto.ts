import { Transform } from 'class-transformer';
import {
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class GetEstimateDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  make: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  model: string;

  @IsNumber()
  @Min(1930)
  @Max(2050)
  @Transform(({ value }) => parseInt(value))
  @IsOptional()
  year: number;

  @IsNumber()
  @Min(0)
  @Max(1000000)
  @Transform(({ value }) => parseInt(value))
  @IsOptional()
  mileage: number;

  @IsLongitude()
  @IsNotEmpty()
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  longitude: number;

  @IsLatitude()
  @IsNotEmpty()
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  latitude: number;
}
