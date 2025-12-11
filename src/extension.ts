import * as vscode from 'vscode';
import { IExtension, IExtensionPlugin, IDriverExtensionApi } from '@sqltools/types';
import { ExtensionContext } from 'vscode';
import { DRIVER_ALIASES } from './constants';

const { publisher, name, displayName } = require('../package.json');

export async function activate(extContext: ExtensionContext): Promise<IDriverExtensionApi> {
  const sqltools = vscode.extensions.getExtension<IExtension>('mtxr.sqltools');
  
  if (!sqltools) {
    throw new Error('SQLTools extension not found. Please install it first.');
  }

  await sqltools.activate();

  const api = sqltools.exports;

  const extensionId = `${publisher}.${name}`;
  const plugin: IExtensionPlugin = {
    extensionId,
    name: `${displayName} Plugin`,
    type: 'driver',
    async register(extension) {
      // Register icons
      extension.resourcesMap().set(`driver/${DRIVER_ALIASES[0].value}/icons`, {
        active: extContext.asAbsolutePath('icons/active.png'),
        default: extContext.asAbsolutePath('icons/default.png'),
        inactive: extContext.asAbsolutePath('icons/inactive.png'),
      });

      // Register connection schema for each alias
      DRIVER_ALIASES.forEach(({ value }) => {
        extension.resourcesMap().set(`driver/${value}/extension-id`, extensionId);
        extension.resourcesMap().set(`driver/${value}/connection-schema`, extContext.asAbsolutePath('connection.schema.json'));
        extension.resourcesMap().set(`driver/${value}/ui-schema`, extContext.asAbsolutePath('ui.schema.json'));
      });

      // Register the driver plugin (Language Server side)
      await extension.client.sendRequest('ls/RegisterPlugin', { 
        path: extContext.asAbsolutePath('out/ls/plugin.js') 
      });
    }
  };

  api.registerPlugin(plugin);
  
  return {
    driverName: displayName,
    parseBeforeSaveConnection: ({ connInfo }) => {
      // Normalize server URL to urls array
      if (connInfo.server && !connInfo.urls) {
        connInfo.urls = [connInfo.server];
      }
      return connInfo;
    },
    parseBeforeEditConnection: ({ connInfo }) => {
      // Convert urls array back to server for display
      if (connInfo.urls && connInfo.urls.length > 0 && !connInfo.server) {
        connInfo.server = connInfo.urls[0];
      }
      return connInfo;
    },
    driverAliases: DRIVER_ALIASES,
  };
}

export function deactivate() {
  // Cleanup if needed
}
