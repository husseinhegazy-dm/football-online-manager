import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PlayerDocument = Player & Document;

export enum PlayerPosition {
  GOALKEEPER = 'GOALKEEPER',
  DEFENDER = 'DEFENDER',
  MIDFIELDER = 'MIDFIELDER',
  ATTACKER = 'ATTACKER',
}

@Schema({ timestamps: true })
export class Player {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  position: PlayerPosition;

  @Prop({ required: true })
  age: number;

  @Prop({ required: true })
  nationality: string;

  @Prop({ required: true, default: 0 })
  value: number;

  @Prop({ required: true })
  teamId: Types.ObjectId;

  @Prop({ default: false })
  isOnTransferList: boolean;

  @Prop({ default: 0 })
  transferPrice: number;

  @Prop({ type: Date, default: null })
  transferListedAt: Date | null;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const PlayerSchema = SchemaFactory.createForClass(Player);
