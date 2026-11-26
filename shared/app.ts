// one per walkthroughs/<name>/app.ts; playwright.config.ts turns each into projects
export type App = {
  name: string; // folder name under walkthroughs/, also the --project name
  baseURL: string;
};

// where <name>:setup saves the logged-in session and <name> loads it
export const authFile = (app: App) => `playwright/.auth/${app.name}.json`;
