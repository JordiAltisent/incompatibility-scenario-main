// Angular core and form modules
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";

// Third-party translation module
import { TranslateModule } from "@ngx-translate/core";

// eUI standalone UI components
import { EUI_PAGE } from '@eui/components/eui-page';
import { EUI_BUTTON } from '@eui/components/eui-button';
import { EUI_BUTTON_GROUP } from '@eui/components/eui-button-group';
import { EUI_INPUT_TEXT } from '@eui/components/eui-input-text';
import { EUI_FILE_UPLOAD } from '@eui/components/eui-file-upload';
import { EUI_INPUT_CHECKBOX } from '@eui/components/eui-input-checkbox';
import { EUI_TABS } from '@eui/components/eui-tabs-v2';
import { EUI_CARD } from '@eui/components/eui-card';
import { EUI_TABLE_V2 } from '@eui/components/eui-table-v2';
import { EUI_MESSAGE_BOX } from '@eui/components/eui-message-box';
import { EUI_ALERT } from '@eui/components/eui-alert';
import { EUI_PROGRESS_BAR } from '@eui/components/eui-progress-bar';
import { EUI_BADGE } from '@eui/components/eui-badge';
import { EUI_FEEDBACK_MESSAGE } from '@eui/components/eui-feedback-message';
import { EUI_DROPDOWN } from '@eui/components/eui-dropdown';
import { EuiTooltipDirective } from '@eui/components/directives';
import { EUI_DIALOG } from '@eui/components/eui-dialog';
import { EUI_BLOCK_CONTENT } from '@eui/components/eui-block-content';
import { EUI_TEXTAREA } from '@eui/components/eui-textarea';
import { EUI_SIDEBAR_MENU } from '@eui/components/eui-sidebar-menu';
import { EUI_ICON } from '@eui/components/eui-icon';
import { EuiLayoutModule } from '@eui/components/layout';
import { EUI_LABEL } from '@eui/components/eui-label';
import { EUI_CHIP } from '@eui/components/eui-chip';

// Custom standalone components
import { ProgressBarComponent } from "./progress-bar/progress-bar.component";

// Grouped eUI components for cleaner imports/exports
const EUI_COMPONENTS = [
  ...EUI_BLOCK_CONTENT,
  ...EUI_DIALOG,
  ...EUI_PAGE,
  ...EUI_ICON,
  ...EUI_BUTTON,
  ...EUI_BUTTON_GROUP,
  ...EUI_INPUT_TEXT,
  ...EUI_FILE_UPLOAD,
  ...EUI_INPUT_CHECKBOX,
  ...EUI_TABS,
  ...EUI_CARD,
  ...EUI_LABEL,
  ...EUI_TABLE_V2,
  ...EUI_MESSAGE_BOX,
  ...EUI_ALERT,
  ...EUI_PROGRESS_BAR,
  ...EUI_BADGE,
  ...EUI_FEEDBACK_MESSAGE,
  ...EUI_DROPDOWN,
  EuiTooltipDirective,
  ...EUI_TEXTAREA,
  ...EUI_SIDEBAR_MENU,
  ...EUI_CHIP
];

// Commonly used Angular and third-party modules
const MODULES = [
  CommonModule,
  FormsModule,
  ReactiveFormsModule,
  TranslateModule,
  EuiLayoutModule,
];

@NgModule({
  // Modules and components available within this module
  imports: [
    ...MODULES,
    ...EUI_COMPONENTS,
    ProgressBarComponent,
  ],
  // Modules and components exported for reuse
  exports: [
    ...MODULES,
    ...EUI_COMPONENTS,
    ProgressBarComponent,
  ]
})
// Shared module for reusable modules and UI components
export class SharedModule {}
