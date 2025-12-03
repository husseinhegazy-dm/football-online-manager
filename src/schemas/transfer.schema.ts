import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TransferDocument = Transfer & Document;

export enum TransferStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

@Schema({ timestamps: true })
export class Transfer {
  @Prop({ required: true })
  playerId: Types.ObjectId;

  @Prop({ required: true })
  fromTeamId: Types.ObjectId;

  @Prop({ required: true })
  toTeamId: Types.ObjectId;

  @Prop({ required: true })
  transferFee: number;

  @Prop({ required: true, default: TransferStatus.PENDING })
  status: TransferStatus;

  @Prop()
  completedAt: Date;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const TransferSchema = SchemaFactory.createForClass(Transfer);
