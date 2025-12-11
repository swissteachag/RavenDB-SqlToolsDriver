import { ILanguageServerPlugin } from '@sqltools/types';
import RavenDBDriver from './driver';

const RavenDBPlugin: ILanguageServerPlugin = {
  register(server) {
    server.getContext().drivers.set('RavenDB', RavenDBDriver as any);
    server.getContext().drivers.set('ravendb', RavenDBDriver as any);
  }
}

export default RavenDBPlugin;
