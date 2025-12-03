import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Team, TeamDocument } from '../schemas/team.schema';
import { PlayerDocument } from '../schemas/player.schema';
import { TeamService } from './team.service';

@Processor('team-creation')
export class TeamCreationProcessor {
  constructor(
    @InjectModel(Team.name) private teamModel: Model<TeamDocument>,
    private teamService: TeamService,
  ) {}

  @Process('create-team')
  async handleTeamCreation(job: Job) {
    const { teamId } = job.data;

    try {
      console.log(`Starting team creation for team ${teamId}`);

      // Generate players for the team
      const players = await this.teamService.generatePlayers(teamId);

      // Update team status to active
      await this.teamModel.findByIdAndUpdate(teamId, {
        status: 'active',
        playerIds: players.map((player) => (player as any)._id),
      });

      console.log(
        `Team ${teamId} created successfully with ${players.length} players`,
      );

      return { teamId, playerCount: players.length };
    } catch (error) {
      console.error(`Failed to create team ${teamId}:`, error);

      // Update team status to failed
      await this.teamModel.findByIdAndUpdate(teamId, {
        status: 'failed',
      });

      throw error;
    }
  }
}
