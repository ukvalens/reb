import { useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { FC_GenerateDeliveryNote } from "../../actions";

interface DeliveryNoteProps {
  batch_id: string;
  school_code: string;
  onClose: () => void;
}

const DeliveryNote = (props: DeliveryNoteProps) => {
  const [value, setValue] = useState("");
  const [generatingDocument, setGeneratingDocument] = useState(false);

  const handleChange = (content: string) => {
    setValue(content);
  };

  const GenerateDeliveryNote = async () => {
    if (generatingDocument) return;

    FC_GenerateDeliveryNote(
      {
        batch_id: props.batch_id ?? "",
        note: value.replace(/<\/?[^>]+(>|$)/g, ""),
        school_code: props.school_code,
      },
      async (
        loading: boolean,
        res: {
          data: Blob | null;
          msg: string;
          type: "SUCCESS" | "ERROR";
        } | null
      ) => {
        setGeneratingDocument(loading);
        if (res?.type === "SUCCESS" && res.data) {
          const pdfBlob = res.data;
          const pdfUrl = URL.createObjectURL(pdfBlob);
          setGeneratingDocument(false);
          props.onClose();
          window.open(pdfUrl, "_blank");
        }
        if (res?.type === "ERROR") {
          console.log(res.data);
          setGeneratingDocument(false);
        }
      }
    );
  };

  return (
    <div className="p-1 px-3">
      <div className="bg-primary-50 rounded-lg my-2 p-4">
        <div className="font-bold mb-2 -mt-1 text-xl uppercase">Add Note</div>
        <div className="w-full overflow-x-auto">
          <div className="text-center text-6xl text-black pt-3">
            <ReactQuill
              theme="snow"
              value={value}
              onChange={handleChange}
              className="w-full bg-white rounded-lg overflow-hidden h-96 text-sm"
              placeholder="Delivery message here"
            />
          </div>
        </div>
        <div
          onClick={() => {
            GenerateDeliveryNote();
          }}
          className={`px-4 py-2 mt-4 text-center gap-2 rounded-lg bg-green-600 hover:bg-green-700 text-white cursor-pointer ${
            generatingDocument && "animate__animated animate-pulse"
          }`}
        >
          {generatingDocument ? "Please wait ..." : "Generate"}
        </div>
      </div>
    </div>
  );
};

export default DeliveryNote;
