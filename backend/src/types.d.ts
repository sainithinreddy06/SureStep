declare namespace Express {
  interface Request {
    auth?: { uid: string; email?: string };
      cancellationSignal: AbortSignal;
  }
}
