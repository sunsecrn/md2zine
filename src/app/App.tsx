import SplitView from "./layout/SplitView";
import EditorPane from "../editor/EditorPane";
import PreviewPane from "../preview/PreviewPane";
import Header from "./Header";
import ControlsBar from "./ControlsBar";

export default function App() {
  return (
    <div className="page">
      <Header />
      <div className="controls-pane">
        <ControlsBar />
      </div>
      <SplitView left={<EditorPane />} right={<PreviewPane />} />
    </div>
  );
}
