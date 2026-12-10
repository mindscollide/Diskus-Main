import React from "react";
import styles from "./AgendaWise.module.css";
import { Col, Row } from "react-bootstrap";
import { AttachmentViewer } from "../../../../../../components/elements";
const FilesMappingAgendaWiseMinutes = ({
  showMoreIndex,
  Itemsdata,
  showMore,
  detailIndex,
  downloadDocument,
  pdfData,
  getFileExtension,
}) => {
  return (
    <>
      {showMoreIndex === detailIndex && showMore === true ? (
        <section className={styles["viewAgendaWiseFiles"]}>
          <Row>
            {Itemsdata.minutesAttachmets.map((filesname, parentIndex) => {
              return filesname.files.map((data, index) => (
                <Col lg={4} md={4} sm={4} key={`${parentIndex}-${index}`}>
                  <AttachmentViewer
                    data={data}
                    id={data.pK_FileID}
                    fk_UID={0}
                    canDelete={false}
                    name={data.displayFileName}
                    handleClickDownload={() => downloadDocument?.(data)}
                    handleEyeIcon={() =>
                      pdfData?.(data, getFileExtension?.(data?.displayFileName))
                    }
                  />
                </Col>
              ));
            })}
          </Row>
        </section>
      ) : null}
    </>
  );
};

export default FilesMappingAgendaWiseMinutes;
