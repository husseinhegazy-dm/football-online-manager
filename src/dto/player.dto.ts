import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PlayerPosition } from '../schemas/player.schema';

export class CreatePlayerDto {
  @ApiProperty({ description: 'Player name' })
  @IsString()
  name: string;

  @ApiProperty({ enum: PlayerPosition, description: 'Player position' })
  position: PlayerPosition;

  @ApiProperty({ description: 'Player age' })
  @IsNumber()
  @Min(16)
  @Max(40)
  age: number;

  @ApiProperty({ description: 'Player nationality' })
  @IsString()
  nationality: string;

  @ApiProperty({ description: 'Player value in dollars' })
  @IsNumber()
  @Min(0)
  value: number;
}

export class UpdatePlayerDto {
  @ApiProperty({ required: false, description: 'Player name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    required: false,
    enum: PlayerPosition,
    description: 'Player position',
  })
  @IsOptional()
  position?: PlayerPosition;

  @ApiProperty({ required: false, description: 'Player age' })
  @IsOptional()
  @IsNumber()
  @Min(16)
  @Max(40)
  age?: number;

  @ApiProperty({ required: false, description: 'Player nationality' })
  @IsOptional()
  @IsString()
  nationality?: string;

  @ApiProperty({ required: false, description: 'Player value in dollars' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  value?: number;
}

export class ListPlayerDto {
  @ApiProperty({ required: false, description: 'Player name filter' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    required: false,
    enum: PlayerPosition,
    description: 'Player position filter',
  })
  @IsOptional()
  position?: PlayerPosition;

  @ApiProperty({ required: false, description: 'Minimum price filter' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiProperty({ required: false, description: 'Maximum price filter' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiProperty({ required: false, description: 'Team name filter' })
  @IsOptional()
  @IsString()
  teamName?: string;
}

export class TransferPlayerDto {
  @ApiProperty({ description: 'Transfer price in dollars' })
  @IsNumber()
  @Min(0)
  price: number;
}
