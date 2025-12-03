import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Team, TeamDocument } from '../schemas/team.schema';
import {
  Player,
  PlayerDocument,
  PlayerPosition,
} from '../schemas/player.schema';
import { User, UserDocument } from '../schemas/user.schema';
import { CreateTeamDto, TeamResponseDto } from '../dto/team.dto';
import { CreatePlayerDto } from '../dto/player.dto';

@Injectable()
export class TeamService {
  constructor(
    @InjectModel(Team.name) private teamModel: Model<TeamDocument>,
    @InjectModel(Player.name) private playerModel: Model<PlayerDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectQueue('team-creation') private teamCreationQueue: Queue,
  ) {}

  async createTeam(
    userId: string,
    createTeamDto: CreateTeamDto,
  ): Promise<TeamResponseDto> {
    const existingTeam = await this.teamModel.findOne({ userId });
    if (existingTeam) {
      throw new ConflictException('User already has a team');
    }

    const team = new this.teamModel({
      name: createTeamDto.name,
      userId,
      budget: 5000000,
      status: 'creating',
    });
    await team.save();

    // Add team creation job to queue
    await this.teamCreationQueue.add('create-team', {
      teamId: team._id,
      userId,
    });

    return {
      id: team._id.toString(),
      name: team.name,
      budget: team.budget,
      playerCount: 0,
      status: team.status,
    };
  }

  async getUserTeam(userId: string): Promise<TeamResponseDto> {
    const team = await this.teamModel.findOne({ userId });
    if (!team) {
      throw new NotFoundException('Team not found');
    }

    const playerCount = await this.playerModel.countDocuments({
      teamId: team._id,
    });

    return {
      id: team._id.toString(),
      name: team.name,
      budget: team.budget,
      playerCount,
      status: team.status,
    };
  }

  async getTeamPlayers(teamId: string): Promise<Player[]> {
    return this.playerModel.find({ teamId }).exec();
  }

  async generatePlayers(teamId: string): Promise<Player[]> {
    const players: Player[] = [];

    // Generate 3 goalkeepers
    for (let i = 0; i < 3; i++) {
      const player = await this.createPlayer(teamId, {
        name: this.generatePlayerName(),
        position: PlayerPosition.GOALKEEPER,
        age: this.generateRandomAge(),
        nationality: this.generateRandomNationality(),
        value: this.generateRandomValue(PlayerPosition.GOALKEEPER),
      });
      players.push(player);
    }

    // Generate 6 defenders
    for (let i = 0; i < 6; i++) {
      const player = await this.createPlayer(teamId, {
        name: this.generatePlayerName(),
        position: PlayerPosition.DEFENDER,
        age: this.generateRandomAge(),
        nationality: this.generateRandomNationality(),
        value: this.generateRandomValue(PlayerPosition.DEFENDER),
      });
      players.push(player);
    }

    // Generate 6 midfielders
    for (let i = 0; i < 6; i++) {
      const player = await this.createPlayer(teamId, {
        name: this.generatePlayerName(),
        position: PlayerPosition.MIDFIELDER,
        age: this.generateRandomAge(),
        nationality: this.generateRandomNationality(),
        value: this.generateRandomValue(PlayerPosition.MIDFIELDER),
      });
      players.push(player);
    }

    // Generate 5 attackers
    for (let i = 0; i < 5; i++) {
      const player = await this.createPlayer(teamId, {
        name: this.generatePlayerName(),
        position: PlayerPosition.ATTACKER,
        age: this.generateRandomAge(),
        nationality: this.generateRandomNationality(),
        value: this.generateRandomValue(PlayerPosition.ATTACKER),
      });
      players.push(player);
    }

    return players;
  }

  private async createPlayer(
    teamId: string,
    createPlayerDto: CreatePlayerDto,
  ): Promise<Player> {
    const player = new this.playerModel({
      ...createPlayerDto,
      teamId,
    });
    return player.save();
  }

  private generatePlayerName(): string {
    const firstNames = [
      'John',
      'David',
      'Michael',
      'James',
      'Robert',
      'William',
      'Daniel',
      'Matthew',
      'Christopher',
      'Joseph',
    ];
    const lastNames = [
      'Smith',
      'Johnson',
      'Williams',
      'Brown',
      'Jones',
      'Garcia',
      'Miller',
      'Davis',
      'Rodriguez',
      'Martinez',
    ];

    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];

    return `${firstName} ${lastName}`;
  }

  private generateRandomAge(): number {
    return Math.floor(Math.random() * 15) + 18; // 18-32 years old
  }

  private generateRandomNationality(): string {
    const nationalities = [
      'Brazil',
      'Argentina',
      'Germany',
      'Spain',
      'France',
      'England',
      'Italy',
      'Portugal',
      'Netherlands',
      'Belgium',
    ];
    return nationalities[Math.floor(Math.random() * nationalities.length)];
  }

  private generateRandomValue(position: PlayerPosition): number {
    const baseValues = {
      [PlayerPosition.GOALKEEPER]: 500000,
      [PlayerPosition.DEFENDER]: 800000,
      [PlayerPosition.MIDFIELDER]: 1000000,
      [PlayerPosition.ATTACKER]: 1200000,
    };

    const baseValue = baseValues[position];
    const variation = Math.random() * 0.5 + 0.75; // 75% to 125% of base value
    return Math.floor(baseValue * variation);
  }
}
