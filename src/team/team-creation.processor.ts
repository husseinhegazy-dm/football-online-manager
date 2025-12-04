import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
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

  @Process('create-team-from-registration')
  async handleTeamCreationFromRegistration(job: Job) {
    const { userId } = job.data;

    try {
      console.log(
        `Starting team creation from registration for user ${userId.toString()}`,
      );

      // Check if user already has a team
      const existingTeam = await this.teamModel.findOne({
        userId: new Types.ObjectId(userId),
      });
      if (existingTeam) {
        console.log(
          `User ${userId.toString()} already has a team, skipping creation`,
        );
        return {
          userId: userId.toString(),
          skipped: true,
          reason: 'User already has a team',
        };
      }

      // Create a default team for the user
      const team = new this.teamModel({
        name: 'My Team',
        userId: new Types.ObjectId(userId),
        budget: 5000000,
        status: 'creating',
      });
      await team.save();

      console.log(`Created team ${team._id} for user ${userId.toString()}`);

      // Generate players for the team
      const players = await this.teamService.generatePlayers(
        team._id.toString(),
      );

      // Update team status to active
      await this.teamModel.findByIdAndUpdate(team._id, {
        status: 'active',
      });

      console.log(
        `Team ${team._id} created successfully from registration with ${players.length} players`,
      );

      return { teamId: team._id, playerCount: players.length };
    } catch (error) {
      console.error(
        `Failed to create team from registration for user ${userId.toString()}:`,
        error,
      );
      throw error;
    }
  }
}
