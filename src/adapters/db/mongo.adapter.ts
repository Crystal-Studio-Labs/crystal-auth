import mongoose, { Schema, Document, Model } from 'mongoose';
import { IDatabaseAdapter } from '../../interfaces/database.adapter.interface';
import { IUser, ISecurityLog, UserRole } from '../../interfaces/user.interface';
import { AppError } from '../../middleware/error.middleware';

// Mongoose User Document Interface
interface IUserDocument extends Omit<IUser, 'id'>, Document {}

// Mongoose Security Log Document Interface
interface ISecurityLogDocument extends Omit<ISecurityLog, 'id'>, Document {}

const UserSchema = new Schema<IUserDocument>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username must not exceed 30 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin', 'moderator'],
      default: 'user',
    },
    verified: {
      type: Boolean,
      default: false,
    },
    verificationToken: {
      type: String,
      select: false,
    },
    verificationTokenExpiry: {
      type: Date,
      select: false,
    },
    resetToken: {
      type: String,
      select: false,
    },
    resetTokenExpiry: {
      type: Date,
      select: false,
    },
    
    // MFA settings
    mfaEnabled: {
      type: Boolean,
      default: false,
    },
    mfaSecret: {
      type: String,
      select: false,
    },
    mfaBackupCodes: {
      type: [String],
      select: false,
    },
    
    // Account Lockout settings
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });
UserSchema.index({ verificationToken: 1 });
UserSchema.index({ resetToken: 1 });

const SecurityLogSchema = new Schema<ISecurityLogDocument>(
  {
    userId: { type: String, required: true },
    email: { type: String, required: true },
    action: { type: String, required: true },
    ipAddress: { type: String, required: true },
    userAgent: { type: String, required: true },
    details: { type: String },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

SecurityLogSchema.index({ userId: 1 });
SecurityLogSchema.index({ action: 1 });

const UserModel: Model<IUserDocument> = mongoose.models.User || mongoose.model<IUserDocument>('User', UserSchema);
const SecurityLogModel: Model<ISecurityLogDocument> = mongoose.models.SecurityLog || mongoose.model<ISecurityLogDocument>('SecurityLog', SecurityLogSchema);

export class MongoDatabaseAdapter implements IDatabaseAdapter {
  private mongoUri: string;

  constructor(mongoUri: string) {
    this.mongoUri = mongoUri;
  }

  async connect(): Promise<void> {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(this.mongoUri);
      console.log('✅ MongoDB connected successfully');
    }
  }

  async disconnect(): Promise<void> {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('MongoDB disconnected');
    }
  }

  private mapUser(doc: IUserDocument | null): IUser | null {
    if (!doc) return null;
    const obj = doc.toObject({ getters: true });
    return {
      id: obj.id || obj._id.toString(),
      username: obj.username,
      email: obj.email,
      password: obj.password,
      role: obj.role as UserRole,
      verified: obj.verified,
      verificationToken: obj.verificationToken,
      verificationTokenExpiry: obj.verificationTokenExpiry,
      resetToken: obj.resetToken,
      resetTokenExpiry: obj.resetTokenExpiry,
      mfaEnabled: obj.mfaEnabled,
      mfaSecret: obj.mfaSecret,
      mfaBackupCodes: obj.mfaBackupCodes,
      loginAttempts: obj.loginAttempts,
      lockUntil: obj.lockUntil,
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
    };
  }

  async findUserById(id: string): Promise<IUser | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const user = await UserModel.findById(id).select('+password +mfaSecret +mfaBackupCodes +verificationToken +verificationTokenExpiry +resetToken +resetTokenExpiry');
    return this.mapUser(user);
  }

  async findUserByEmail(email: string): Promise<IUser | null> {
    const user = await UserModel.findOne({ email }).select('+password +mfaSecret +mfaBackupCodes +verificationToken +verificationTokenExpiry +resetToken +resetTokenExpiry');
    return this.mapUser(user);
  }

  async findUserByUsername(username: string): Promise<IUser | null> {
    const user = await UserModel.findOne({ username }).select('+password +mfaSecret +mfaBackupCodes +verificationToken +verificationTokenExpiry +resetToken +resetTokenExpiry');
    return this.mapUser(user);
  }

  async findUserByVerificationToken(token: string): Promise<IUser | null> {
    const user = await UserModel.findOne({ verificationToken: token }).select('+password +mfaSecret +mfaBackupCodes +verificationToken +verificationTokenExpiry +resetToken +resetTokenExpiry');
    return this.mapUser(user);
  }

  async findUserByResetToken(token: string): Promise<IUser | null> {
    const user = await UserModel.findOne({ resetToken: token }).select('+password +mfaSecret +mfaBackupCodes +verificationToken +verificationTokenExpiry +resetToken +resetTokenExpiry');
    return this.mapUser(user);
  }

  async createUser(user: Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<IUser> {
    const doc = await UserModel.create(user);
    const mapped = this.mapUser(doc);
    if (!mapped) throw new AppError('Error creating user document', 500);
    return mapped;
  }

  async updateUser(id: string, updates: Partial<Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>>): Promise<IUser> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid user ID', 400);
    }
    const doc = await UserModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).select('+password +mfaSecret +mfaBackupCodes +verificationToken +verificationTokenExpiry +resetToken +resetTokenExpiry');
    if (!doc) {
      throw new AppError('User not found', 404);
    }
    const mapped = this.mapUser(doc);
    if (!mapped) throw new AppError('Error mapping updated user', 500);
    return mapped;
  }

  async deleteUser(id: string): Promise<void> {
    if (!mongoose.Types.ObjectId.isValid(id)) return;
    await UserModel.findByIdAndDelete(id);
  }

  async createSecurityLog(log: Omit<ISecurityLog, 'id' | 'createdAt'>): Promise<void> {
    await SecurityLogModel.create(log);
  }

  async getSecurityLogs(userId?: string, limit = 50): Promise<ISecurityLog[]> {
    const query = userId ? { userId } : {};
    const docs = await SecurityLogModel.find(query).sort({ createdAt: -1 }).limit(limit);
    return docs.map(doc => {
      const obj = doc.toObject();
      return {
        id: obj._id.toString(),
        userId: obj.userId,
        email: obj.email,
        action: obj.action,
        ipAddress: obj.ipAddress,
        userAgent: obj.userAgent,
        details: obj.details,
        createdAt: obj.createdAt,
      };
    });
  }

  async getAllUsers(limit = 100, offset = 0): Promise<{ users: IUser[]; total: number }> {
    const [docs, total] = await Promise.all([
      UserModel.find().skip(offset).limit(limit),
      UserModel.countDocuments(),
    ]);
    return {
      users: docs.map(doc => this.mapUser(doc) as IUser),
      total,
    };
  }
}
