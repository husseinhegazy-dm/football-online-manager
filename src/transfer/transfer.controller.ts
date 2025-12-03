import {
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../types/auth.types';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TransferService } from './transfer.service';
import { ListPlayerDto, TransferPlayerDto } from '../dto/player.dto';

@ApiTags('Transfer Market')
@ApiBearerAuth()
@Controller('transfers')
@UseGuards(JwtAuthGuard)
export class TransferController {
  constructor(private readonly transferService: TransferService) {}

  @Get('market')
  @ApiOperation({ summary: 'Get transfer listed players' })
  @ApiQuery({
    name: 'name',
    required: false,
    description: 'Filter by player name',
  })
  @ApiQuery({
    name: 'position',
    required: false,
    description: 'Filter by player position',
  })
  @ApiQuery({
    name: 'minPrice',
    required: false,
    description: 'Minimum price filter',
  })
  @ApiQuery({
    name: 'maxPrice',
    required: false,
    description: 'Maximum price filter',
  })
  @ApiQuery({
    name: 'teamName',
    required: false,
    description: 'Filter by team name',
  })
  @ApiResponse({ status: 200, description: 'Players retrieved successfully' })
  async getTransferListedPlayers(@Query() filters: ListPlayerDto) {
    return this.transferService.getTransferListedPlayers(filters);
  }

  @Get('players/:id')
  @ApiOperation({ summary: 'Get player by ID' })
  @ApiResponse({ status: 200, description: 'Player retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Player not found' })
  async getPlayer(@Param('id') playerId: string) {
    return this.transferService.getPlayerById(playerId);
  }

  @Post('players/:id/list')
  @ApiOperation({ summary: 'List player for transfer' })
  @ApiResponse({ status: 200, description: 'Player listed successfully' })
  @ApiResponse({ status: 404, description: 'Player not found' })
  @ApiResponse({ status: 409, description: 'Player already on transfer list' })
  async listPlayerForTransfer(
    @Request() req: AuthenticatedRequest,
    @Param('id') playerId: string,
    @Body() transferDto: TransferPlayerDto,
  ) {
    return this.transferService.listPlayerForTransfer(
      req.user._id,
      playerId,
      transferDto,
    );
  }

  @Post('players/:id/unlist')
  @ApiOperation({ summary: 'Remove player from transfer list' })
  @ApiResponse({ status: 200, description: 'Player unlisted successfully' })
  @ApiResponse({ status: 404, description: 'Player not found' })
  @ApiResponse({ status: 409, description: 'Player not on transfer list' })
  async removePlayerFromTransferList(
    @Request() req: AuthenticatedRequest,
    @Param('id') playerId: string,
  ) {
    return this.transferService.removePlayerFromTransferList(
      req.user._id,
      playerId,
    );
  }

  @Post('players/:id/buy')
  @ApiOperation({ summary: 'Buy player from transfer market' })
  @ApiResponse({ status: 200, description: 'Player bought successfully' })
  @ApiResponse({ status: 404, description: 'Player not found' })
  @ApiResponse({
    status: 400,
    description: 'Insufficient budget or team size constraints',
  })
  @ApiResponse({
    status: 409,
    description: 'Player not available for transfer',
  })
  async buyPlayer(
    @Request() req: AuthenticatedRequest,
    @Param('id') playerId: string,
  ) {
    return this.transferService.buyPlayer(req.user._id, playerId);
  }
}
