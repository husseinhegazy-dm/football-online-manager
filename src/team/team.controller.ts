import {
  Controller,
  Get,
  Patch,
  UseGuards,
  Body,
  Request,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../types/auth.types';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TeamService } from './team.service';
import { TeamResponseDto, UpdateTeamNameDto } from '../dto/team.dto';

@ApiTags('Teams')
@ApiBearerAuth()
@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get('my-team')
  @ApiOperation({ summary: 'Get user team' })
  @ApiResponse({
    status: 200,
    description: 'Team retrieved successfully',
    type: TeamResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Team not found' })
  async getMyTeam(
    @Request() req: AuthenticatedRequest,
  ): Promise<TeamResponseDto> {
    return this.teamService.getUserTeam(req.user._id);
  }

  @Get('my-players')
  @ApiOperation({ summary: 'Get user team players' })
  @ApiResponse({ status: 200, description: 'Players retrieved successfully' })
  async getMyPlayers(@Request() req: AuthenticatedRequest) {
    const team = await this.teamService.getUserTeam(req.user._id);
    return this.teamService.getTeamPlayers(team.id);
  }

  @Patch('name')
  @ApiOperation({ summary: 'Update team name' })
  @ApiResponse({
    status: 200,
    description: 'Team name updated successfully',
    type: TeamResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Team not found' })
  async updateTeamName(
    @Request() req: AuthenticatedRequest,
    @Body() updateTeamNameDto: UpdateTeamNameDto,
  ): Promise<TeamResponseDto> {
    return this.teamService.updateTeamName(
      req.user._id,
      updateTeamNameDto.name,
    );
  }
}
