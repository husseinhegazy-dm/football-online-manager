import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { MongooseModule } from '@nestjs/mongoose';
import { TeamService } from './team.service';
import { TeamController } from './team.controller';
import { TeamCreationProcessor } from './team-creation.processor';
import { Team, TeamSchema } from '../schemas/team.schema';
import { Player, PlayerSchema } from '../schemas/player.schema';
import { User, UserSchema } from '../schemas/user.schema';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'team-creation',
    }),
    MongooseModule.forFeature([
      { name: Team.name, schema: TeamSchema },
      { name: Player.name, schema: PlayerSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [TeamController],
  providers: [TeamService, TeamCreationProcessor],
  exports: [TeamService],
})
export class TeamModule {}
