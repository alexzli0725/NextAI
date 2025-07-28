import Speech from "speak-tts";
import { splitSentences } from "speak-tts/lib/utils";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { Button, Input } from "antd";
import Search from "antd/es/input/Search";
import "@ant-design/v5-patch-for-react-19";
import { AudioOutlined } from "@ant-design/icons";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
const DOMAIN = "http://localhost:5001";

const searchContaner = {
  display: "flex",
  justifyContent: "center",
};

const ChatComponent = (props) => {
  const { handleResp, isLoading, setIsLoading } = props;
  const [searchValue, setSearchValue] = useState("");
  const [isCharModeOn, setIsCharModeOn] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speech, setSpeech] = useState();
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable,
  } = useSpeechRecognition();

  useEffect(() => {
    const speech = new Speech();
    speech
      .init({
        volume: 1,
        lang: "en-US",
        rate: 1,
        pitch: 1,
        voice: "Google US English",
        splitSentences: true,
      })
      .then((data) => {
        console.log("Speech is ready, voices are available", data);
        setSpeech(speech);
      })
      .catch((e) => {
        console.log("An error occured while initializing: ", e);
      });
  }, []);

  // When listening becomes
  // false (indicating that speech recognition has
  // stopped) and transcript is not empty,
  // it triggers the onSearch function with
  // the captured transcript and then
  // updates the isRecording state to false.
  useEffect(() => {
    if (!listening && !!transcript) {
      (async () => await onSearch(transcript))();
      setIsRecording(false);
    }
  }, [listening, transcript]);

  const talk = (what2say) => {
    speech
      .speak({
        text: what2say,
        queue: false,
        listeners: {
          onstart: () => {
            console.log("Start utterance");
          },
          onend: () => {
            console.log("End utterance");
          },
          onresume: () => {
            console.log("Resume utterance");
          },
          onboundary: (event) => {
            console.log(
              // event type can be words or sentences, etc.
              event.name +
                " boundary react after " +
                // elapsetime since speech started
                event.elapsedTime +
                " miliseconds."
            );
          },
        },
      })
      .then(() => {
        console.log("Success!");
        userStartConvo();
      })
      .catch((e) => {
        console.error("An error occurred: ", e);
      });
  };

  const userStartConvo = () => {
    SpeechRecognition.startListening();
    setIsRecording(true);
    resetEverything();
  };

  // Resets the transcription state using resetTranscript(), presumably clearing previously captured speech data.
  const resetEverything = () => {
    resetTranscript();
  };

  const chatModeClickHandler = () => {
    setIsCharModeOn(!isCharModeOn);
    setIsRecording(false);
    SpeechRecognition.stopListening();
  };

  const recordingClickHandler = () => {
    if (isRecording) {
      setIsRecording(false);
      SpeechRecognition.stopListening();
    } else {
      setIsRecording(true);
      SpeechRecognition.startListening();
    }
  };

  const onSearch = async (question) => {
    setSearchValue("");
    setIsLoading(true);

    try {
      const response = await axios.get(`${DOMAIN}/chat`, {
        params: {
          question,
        },
      });
      handleResp(question, response.data);
      if (isCharModeOn) {
        talk(response.data);
      }
    } catch (error) {
      console.error(`Error: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };
  const handleChange = (e) => {
    setSearchValue(e.target.value);
  };
  return (
    <div style={searchContaner}>
      {!isCharModeOn && (
        <Search
          placeholder="input search text"
          enterButton="Ask"
          size="large"
          onSearch={onSearch}
          loading={isLoading}
          value={searchValue}
          onChange={handleChange}
        />
      )}
      <Button
        type="primary"
        size="large"
        danger={isCharModeOn}
        onClick={chatModeClickHandler}
        style={{ marginLeft: "5px" }}
      >
        Chat Mode: {isCharModeOn ? "On" : "Off"}
      </Button>
      {isCharModeOn && (
        <Button
          type="primary"
          icon={<AudioOutlined />}
          size="large"
          danger={isRecording}
          onClick={recordingClickHandler}
          style={{ marginLeft: "5px" }}
        >
          {isRecording ? "Recording..." : "Click to record"}
        </Button>
      )}
    </div>
  );
};

export default ChatComponent;
