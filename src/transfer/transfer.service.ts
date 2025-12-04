import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Player, PlayerDocument } from '../schemas/player.schema';
import { Team, TeamDocument } from '../schemas/team.schema';
import {
  Transfer,
  TransferDocument,
  TransferStatus,
} from '../schemas/transfer.schema';
import { ListPlayerDto, TransferPlayerDto } from '../dto/player.dto';
import { PopulatedPlayer } from '../types/populated.types';

@Injectable()
export class TransferService {
  constructor(
    @InjectModel(Player.name) private playerModel: Model<PlayerDocument>,
    @InjectModel(Team.name) private teamModel: Model<TeamDocument>,
    @InjectModel(Transfer.name) private transferModel: Model<TransferDocument>,
  ) {}

  async listPlayerForTransfer(
    userId: string,
    playerId: string,
    transferDto: TransferPlayerDto,
  ): Promise<Player> {
    const player = (await this.playerModel
      .findById(playerId)
      .populate('teamId')) as unknown as PopulatedPlayer;
    if (!player) {
      throw new NotFoundException('Player not found');
    }
    console.log("USER", userId)
    const team = await this.teamModel.findOne({
      userId: new Types.ObjectId(userId),
    });
    console.log(team, player, player.teamId, 'user', userId);
    if (!team || player?.teamId.toString() !== team?._id?.toString()) {
      throw new UnauthorizedException(
        'You can only list players from your own team',
      );
    }

    if (player.isOnTransferList) {
      throw new ConflictException('Player is already on transfer list');
    }

    player.isOnTransferList = true;
    player.transferPrice = transferDto.price;
    player.transferListedAt = new Date();

    return (player as unknown as PlayerDocument).save();
  }

  async removePlayerFromTransferList(
    userId: string,
    playerId: string,
  ): Promise<Player> {
    const player = (await this.playerModel
      .findById(playerId)
      .populate('teamId')) as unknown as PopulatedPlayer;
    if (!player) {
      throw new NotFoundException('Player not found');
    }

    const team = await this.teamModel.findOne({
      userId: new Types.ObjectId(userId),
    });
    if (!team || player?.teamId.toString() !== team?._id?.toString()) {
      throw new UnauthorizedException(
        'You can only remove players from your own team',
      );
    }

    if (!player.isOnTransferList) {
      throw new ConflictException('Player is not on transfer list');
    }

    player.isOnTransferList = false;
    player.transferPrice = 0;
    player.transferListedAt = null;

    return (player as unknown as PlayerDocument).save();
  }

  async buyPlayer(buyerUserId: string, playerId: string): Promise<Transfer> {
    const player = (await this.playerModel
      .findById(playerId)
      .populate('teamId')) as unknown as PopulatedPlayer;
    if (!player) {
      throw new NotFoundException('Player not found');
    }

    if (!player.isOnTransferList) {
      throw new ConflictException('Player is not available for transfer');
    }

    const buyerTeam = await this.teamModel.findOne({ userId: new Types.ObjectId(buyerUserId) });
    if (!buyerTeam) {
      throw new NotFoundException('Buyer team not found');
    }

    const sellerTeam = await this.teamModel.findById(player.teamId);
    if (!sellerTeam) {
      throw new NotFoundException('Seller team not found');
    }

    if (buyerTeam._id.toString() === sellerTeam._id.toString()) {
      throw new ConflictException('Cannot buy players from your own team');
    }

    // Check if buyer has enough budget
    const transferFee = Math.floor(player.transferPrice * 0.95); // 95% of asking price
    if (buyerTeam.budget < transferFee) {
      throw new BadRequestException('Insufficient budget');
    }

    // Check team size constraints
    const buyerPlayerCount = await this.playerModel.countDocuments({
      teamId: buyerTeam._id,
    });
    console.log("buyerPlayerCount",buyerPlayerCount)
    if (buyerPlayerCount >= 25) {
      throw new ConflictException(
        'Buyer team already has maximum number of players (25)',
      );
    }

    const sellerPlayerCount = await this.playerModel.countDocuments({
      teamId: sellerTeam._id,
    });
    console.log(sellerPlayerCount, sellerTeam._id)
    if (sellerPlayerCount <= 15) {
      throw new ConflictException(
        'Seller team would have less than minimum number of players (15)',
      );
    }

    // Create transfer record
    const transfer = new this.transferModel({
      playerId: (player as any)._id,
      fromTeamId: sellerTeam._id,
      toTeamId: buyerTeam._id,
      transferFee,
      status: TransferStatus.COMPLETED,
      completedAt: new Date(),
    });

    // Update player
    (player as any).teamId = buyerTeam._id;
    player.isOnTransferList = false;
    player.transferPrice = 0;
    player.transferListedAt = null;

    // Update team budgets
    buyerTeam.budget -= transferFee;
    sellerTeam.budget += transferFee;

    // Save all changes
    await Promise.all([
      (player as unknown as PlayerDocument).save(),
      buyerTeam.save(),
      sellerTeam.save(),
      transfer.save(),
    ]);

    return transfer;
  }

  async getTransferListedPlayers(filters: ListPlayerDto): Promise<Player[]> {
    const query: any = { isOnTransferList: true };

    if (filters.name) {
      query.name = { $regex: filters.name, $options: 'i' };
    }

    if (filters.position) {
      query.position = filters.position;
    }

    if (filters.minPrice !== undefined) {
      query.transferPrice = { $gte: filters.minPrice };
    }

    if (filters.maxPrice !== undefined) {
      query.transferPrice = { ...query.transferPrice, $lte: filters.maxPrice };
    }

    if (filters.teamName) {
      const teams = await this.teamModel.find({
        name: { $regex: filters.teamName, $options: 'i' },
      });
      const teamIds = teams.map((team) => team._id);
      query.teamId = { $in: teamIds };
    }

    return this.playerModel.find(query).populate('teamId', 'name').exec();
  }

  async getPlayerById(playerId: string): Promise<Player> {
    const player = await this.playerModel
      .findById(playerId)
      .populate('teamId', 'name');
    if (!player) {
      throw new NotFoundException('Player not found');
    }
    return player;
  }
}
