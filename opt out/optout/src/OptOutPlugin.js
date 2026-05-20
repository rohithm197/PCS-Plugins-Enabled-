import React from "react";
import { VERSION } from "@twilio/flex-ui";
import { FlexPlugin } from "@twilio/flex-plugin";
import OptOutIndicator from "./components/OptOutIndicator";

const PLUGIN_NAME = "OptOutPlugin";

export default class OptOutPlugin extends FlexPlugin {
  constructor() {
    super(PLUGIN_NAME);
  }

  /**
   * This code is run when your plugin is being started
   * Use this to modify any UI components or attach to the actions framework
   *
   * @param flex { typeof import('@twilio/flex-ui') }
   * @param manager { import('@twilio/flex-ui').Manager }
   */
  async init(flex, manager) {
    flex.MessageInput.Content.replace(
      <OptOutIndicator key="opt-out-indicator" />,
      {
        if: (props) => {
          console.log("DEBUG ***", props);
          return !!props.channel.source.channelState.attributes
            .customerOptOutFlag;
        },
      }
    );
  }

  /**
   * Registers the plugin reducers
   *
   * @param manager { Flex.Manager }
   */
  registerReducers(manager) {
    if (!manager.store.addReducer) {
      // eslint-disable-next-line
      console.error(
        `You need FlexUI > 1.9.0 to use built-in redux; you are currently on ${VERSION}`
      );
      return;
    }

    manager.store.addReducer(namespace, reducers);
  }
}
