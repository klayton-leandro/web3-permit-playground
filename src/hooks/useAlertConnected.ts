import { useState, useEffect, useContext } from 'react';
import { Connection } from "types";
import { Config } from "consts/config";
import withReactContent from "sweetalert2-react-content";
import Swal from "sweetalert2";
import { ChainContext } from 'context';

export function useAlertConnected(connected: Connection["status"]) {
  const MySwal = withReactContent(Swal);
  const {loadingPermite} = useContext(ChainContext);
  const [alertShown, setAlertShown] = useState(false);
  const alertConfig = {
    unknown: null,
    connected: null,
    disconnected: null,
    connecting: {
      title: Config.Popup.Connection.title,
      text: Config.Popup.Connection.Fire.title,
      showCancelButton: false,
      showConfirmButton: false,
      timer: Config.Popup.Connection.timer,
      customClass: {
        popup: 'swal2-dark'
      }
    },
  }[connected];

  useEffect(() => {
    if (!alertShown && alertConfig && !loadingPermite) {
      MySwal.fire({
        ...alertConfig,
        didOpen: () => {
          MySwal.showLoading();
        },
        didDestroy() {
          MySwal.close();
        },
        willClose: () => {
          setAlertShown(false);
        },
      })

    }

    if(!alertShown && alertConfig && loadingPermite) { 
      const alertConfig = {
        title: 'Verifying Your Wallet',
        text: "Please wait while we secure your wallet",
        allowOutsideClick: false,
        showConfirmButton: false,
        customClass: {
          popup: 'swal2-dark'
        }
      } 

      MySwal.fire({
        ...alertConfig,
        didOpen: () => {
          MySwal.showLoading();
        },
        didDestroy() {
          MySwal.close();
        },
        willClose: () => {
          setAlertShown(false);
        },
      })
    }
  }, [connected, alertConfig]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setAlertShown(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);
}
