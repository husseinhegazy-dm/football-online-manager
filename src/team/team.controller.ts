import {
  Controller,
  Post,
  Get,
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
import { CreateTeamDto, TeamResponseDto } from '../dto/team.dto';

@ApiTags('Teams')
@ApiBearerAuth()
@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new team' })
  @ApiResponse({
    status: 201,
    description: 'Team created successfully',
    type: TeamResponseDto,
  })
  @ApiResponse({ status: 409, description: 'User already has a team' })
  async createTeam(
    @Request() req: AuthenticatedRequest,
    @Body() createTeamDto: CreateTeamDto,
  ): Promise<TeamResponseDto> {
    return this.teamService.createTeam(req.user._id, createTeamDto);
  }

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
}
