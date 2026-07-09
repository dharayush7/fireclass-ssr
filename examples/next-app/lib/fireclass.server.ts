import "server-only";
import "reflect-metadata";
import { Collection, getFireclass } from "@dharayush7/fireclass-ssr";
import { IsString, Length } from "class-validator";

// Bind Fireclass to the memoized admin Firestore singleton. Credentials are
// read from env vars (FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL /
// FIREBASE_PRIVATE_KEY, or the PROJECT_ID / CLIENT_EMAIL / PRIVATE_KEY aliases),
// or Application Default Credentials. See .env.example.
const { BaseModel } = getFireclass();

@Collection("posts")
export class Post extends BaseModel<Post> {
  @IsString()
  @Length(1, 120)
  title!: string;

  @IsString()
  @Length(1, 1000)
  body!: string;

  createdAt?: Date;

  constructor(data?: Partial<Post>) {
    super(data);
    Object.assign(this, data);
  }
}
