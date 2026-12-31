import{M as t}from"./MdDialog-3SDedXFx.js";import{_ as i}from"./MdFilledButton-CA_0KKZ1.js";import{_ as n}from"./MdTextButton-BMM4-8BF.js";import{_ as s}from"./MdOutlinedTextField-DSHtznKM.js";import{r as e}from"./iframe-C6z_LBMo.js";import"./MdIconButton-B8-PbtEQ.js";import"./buttonSharedProps-DTWGek1E.js";import"./MdRipple-DqjdX9aU.js";import"./MdIcon-z96tpM9N.js";import"./MdButtonBase-YNkyOAq1.js";import"./MdTextField-DN8R8sfU.js";import"./useFormReset-BtfzeOXE.js";import"./fieldAttrs-BX5V2KeY.js";import"./MdOutlinedField-CxUVc3ho.js";import"./preload-helper-PPVm8Dsz.js";const k={title:"Components/Dialog",component:t,args:{closeOnEscape:!0,closeOnBackdropClick:!0,trapFocus:!0,restoreFocus:!0,initialFocus:"#dialog-primary-action"},argTypes:{modelValue:{control:!1}}},p=o=>({components:{MdDialog:t},setup(){return{args:o}},template:`<MdDialog :model-value="true" v-bind="args">
    <template #header>Header</template>
    <div>Lorem ipsum</div>
    <template #footer>Footer</template>
  </MdDialog>`}),m=o=>({components:{MdDialog:t,MdFilledButton:i,MdTextButton:n,MdOutlinedTextField:s},setup(){const l=e(!1),r=e({projectName:"Navigation + Overlay parity",owner:"Design Systems",notes:"Ship MdMenuItem, MdSubMenu, MdTabs, and dialog parity in one release."}),d=()=>{l.value=!0},a=()=>{l.value=!1};return{args:o,form:r,open:l,openDialog:d,closeDialog:a,saveChanges:()=>{a()}}},template:`<div style="padding: 24px; min-height: 420px;">
    <MdFilledButton label="Open Detailed Dialog" @click="openDialog" />

    <MdDialog
      v-model="open"
      :close-on-escape="args.closeOnEscape"
      :close-on-backdrop-click="args.closeOnBackdropClick"
      :trap-focus="args.trapFocus"
      :restore-focus="args.restoreFocus"
      :initial-focus="args.initialFocus"
    >
      <template #header>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <span>Project Settings</span>
          <small style="opacity: 0.72;">Review and update the release metadata before publishing.</small>
        </div>
      </template>

      <div style="display: grid; gap: 12px;">
        <MdOutlinedTextField
          v-model="form.projectName"
          label="Project name"
          supporting-text="Used in release notes and changelog."
        />

        <MdOutlinedTextField
          v-model="form.owner"
          label="Owner"
          supporting-text="Team or individual responsible for this release."
        />

        <MdOutlinedTextField
          v-model="form.notes"
          label="Release notes"
          supporting-text="Short summary for this wave."
        />
      </div>

      <template #footer>
        <MdTextButton label="Cancel" @click="closeDialog" />
        <MdFilledButton id="dialog-primary-action" label="Save Changes" @click="saveChanges" />
      </template>
    </MdDialog>
  </div>`}),S=p.bind({}),C=m.bind({}),w=()=>({components:{MdDialog:t,MdFilledButton:i,MdTextButton:n,MdOutlinedTextField:s},setup:()=>({open:e(!0),title:e("")}),template:`<div>
    <MdFilledButton label="New event" @click="open = true" />
    <MdDialog v-model="open" full-screen>
      <template #header>New event</template>
      <MdOutlinedTextField v-model="title" label="Title" />
      <template #action><MdTextButton label="Save" @click="open = false" /></template>
    </MdDialog>
  </div>`}),N=["Dialog","DetailedDialog","FullScreen"];export{C as DetailedDialog,S as Dialog,w as FullScreen,N as __namedExportsOrder,k as default};
