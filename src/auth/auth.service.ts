import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Model } from 'mongoose';
import { User, UserDocument } from '../schemas/user.schema';
import { AuthResponseDto } from '../dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
    @InjectQueue('team-creation') private teamCreationQueue: Queue,
  ) {}

  async validateUser(
    email: string,
    password: string,
  ): Promise<UserDocument | null> {
    const user = await this.userModel.findOne({ email });
    if (user && (await user.comparePassword(password))) {
      return user;
    }
    return null;
  }

  async login(email: string, password: string): Promise<AuthResponseDto> {
    const user = await this.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { email: user.email, sub: user._id };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user._id.toString(),
        email: user.email,
      },
    };
  }

  async register(email: string, password: string): Promise<AuthResponseDto> {
    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    const user = new this.userModel({ email, password });
    await user.save();

    // Add team creation job to queue
    await this.teamCreationQueue.add('create-team-from-registration', {
      userId: user._id,
    });

    const payload = { email: user.email, sub: user._id };
    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user._id.toString(),
        email: user.email,
      },
    };
  }

  async authenticate(
    email: string,
    password: string,
  ): Promise<AuthResponseDto> {
    const existingUser = await this.userModel.findOne({ email });

    if (existingUser) {
      return this.login(email, password);
    } else {
      return this.register(email, password);
    }
  }
}
