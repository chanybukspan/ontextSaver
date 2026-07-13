import notifier from 'node-notifier';
import path from 'path';

export interface NotificationServiceOptions {
  title: string;
}

export class NotificationService {
  private readonly title: string;

  constructor(options: NotificationServiceOptions) {
    this.title = options.title;
  }

  public async send(message: string): Promise<void> {
    return new Promise((resolve, reject) => {
      notifier.notify(
        {
          title: this.title,
          message,
          wait: false,
          timeout: 5,
        },
        (error) => {
          if (error) {
            reject(error);
            return;
          }
          resolve();
        },
      );
    });
  }
}
