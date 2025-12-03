import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTeamDto {
  @ApiProperty({ description: 'Team name' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'User ID', required: false })
  userId?: string;
}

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
