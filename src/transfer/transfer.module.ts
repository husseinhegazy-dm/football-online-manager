import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TransferService } from './transfer.service';
import { TransferController } from './transfer.controller';
import { Player, PlayerSchema } from '../schemas/player.schema';
import { Team, TeamSchema } from '../schemas/team.schema';
import { Transfer, TransferSchema } from '../schemas/transfer.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Player.name, schema: PlayerSchema },
      { name: Team.name, schema: TeamSchema },
      { name: Transfer.name, schema: TransferSchema },
    ]),
  ],
  controllers: [TransferController],
  providers: [TransferService],
  exports: [TransferService],
})
export class TransferModule {}
