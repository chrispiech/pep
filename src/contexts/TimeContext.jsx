import React, { useEffect, useState } from "react";

/**
 * This context provides the server time to the client.
 * Caution: because of internet delays it could be incorrect up to 
 * about 1 second. Do not use it for anything which needs more precise
 * timing.
 * 
 * Stores the server time in the serverDelta variable. It is the difference
 * in ms between the server time and the client time.
 * 
 * Kelly edit: without hooking this up to an explicit server, this
 * will always just have a delta of zero, but I kept it to avoid breaking code.
 */

const defaultData = {
  getServerTimeMs: undefined,
  serverTimeLoaded: false,
};

export const TimeContext = React.createContext(defaultData);
export const TimeProvider = ({children}) => {
  const [serverTimeLoaded, setServerTimeLoaded] = useState(false);
  const [serverTimeDelta, setServerDelta] = useState(undefined);

  useEffect(() => {
    // will always be zero, idk
    const serverTime = Date.now();
    const clientTime = Date.now();
    const serverDelta = serverTime - clientTime;

    setServerDelta(serverDelta);
  }, []);

  useEffect(() => {
    if(serverTimeDelta !== undefined) {
      setServerTimeLoaded(true);
    }
  }, [serverTimeDelta])


  const getServerTimeMs = () => {
    if(serverTimeDelta === undefined) {
      return undefined;
    }
    return Date.now() + serverTimeDelta;
  }
  


  return (
    <TimeContext.Provider
      value={{
        getServerTimeMs,
        serverTimeLoaded
      }}
    >
      {children}
    </TimeContext.Provider>
  );
};

