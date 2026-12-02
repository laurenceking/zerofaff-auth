import { TextEncoder, TextDecoder } from "util";

import * as Enzyme from "enzyme";
import Adapter from "@belzile/enzyme-adapter-react-19";

import * as Aphrodite from "aphrodite";
import * as AphroditeNoImportant from "aphrodite/no-important";

if (typeof global.TextEncoder === "undefined") {
  global.TextEncoder = TextEncoder;
}
if (typeof global.TextDecoder === "undefined") {
  global.TextDecoder = TextDecoder;
}

Aphrodite.StyleSheetTestUtils.suppressStyleInjection();
AphroditeNoImportant.StyleSheetTestUtils.suppressStyleInjection();

require("jest-fetch-mock").enableMocks();

Enzyme.configure({ adapter: new Adapter() });
