import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class TeamResponseDto {
  @ApiProperty({ description: 'Team ID' })
  id: string;

  @ApiProperty({ description: 'Team name' })
  name: string;

  @ApiProperty({ description: 'Team budget' })
  budget: number;

  @ApiProperty({ description: 'Number of players' })
  playerCount: number;

  @ApiProperty({ description: 'Team status' })
  status: string;
}

export class UpdateTeamNameDto {
  @ApiProperty({ description: 'New team name', example: 'Manchester United' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3, { message: 'Team name must be at least 3 characters long' })
  @MaxLength(50, { message: 'Team name cannot be longer than 50 characters' })
  name: string;
}
