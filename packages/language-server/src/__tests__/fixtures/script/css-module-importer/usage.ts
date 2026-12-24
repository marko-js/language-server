// A plain TS importer gets the same CSS module type as a template, from the
// content mapper the fixtures' tsconfig names for `.module.css`.
import styles from "./styles.module.css";

export const cls = styles.button;
