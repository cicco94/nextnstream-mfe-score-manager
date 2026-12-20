// Native Federation (v4) config of the REMOTE ("score-manager").
// `name` is how the shell refers to it, `exposes` is what the shell can load.
import { withNativeFederation, shareAll } from '@angular-architects/native-federation/config';

export default withNativeFederation({
  name: 'score-manager',

  exposes: {
    // The shell does: loadRemoteModule('score-manager', './routes')
    './routes': './src/app/score-manager.routes.ts',
  },

  // Every dependency is shared, the design library @cicco94/nextnstream-ui included: inside the shell,
  // compatible versions are downloaded once; with strictVersion, one that doesn't fit the shared version
  // (e.g. a micro-frontend still on an older major) gets its own copy instead of a wrong one.
  shared: {
    ...shareAll(
      { singleton: true, strictVersion: true, requiredVersion: 'auto' },
      {
        overrides: {
          '@angular/core': {
            singleton: true,
            strictVersion: true,
            requiredVersion: 'auto',
            includeSecondaries: { keepAll: true },
          },
        },
      },
    ),
  },

  skip: ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'],
});
