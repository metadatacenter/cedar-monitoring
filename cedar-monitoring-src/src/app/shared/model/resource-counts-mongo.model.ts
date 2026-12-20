import {CedarMonitoring} from "./cedar-monitoring.model";

export class ResourceCountsMongo extends CedarMonitoring {
  field: number = -1;
  element: number = -1;
  template: number = -1;
  instance: number = -1;
  valueConstraint: number = -1;
}
