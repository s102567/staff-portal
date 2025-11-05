import { Step, StepConnector as MuiStepConnector, stepConnectorClasses, StepIconProps, StepLabel, Stepper, styled } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import { FC } from 'react'

interface AppStepperProps {
    steps: string[];
    activeStep: number;
    width?: CSSProperties["width"];
}

const AppStepper: FC<AppStepperProps> = (props) => {
    const { steps, activeStep, width } = props;

    const StepIcon = (props: StepIconProps) => {
        const { active, completed, className } = props;

        return (
            <StepIconRoot ownerState={{ completed, active }} className={className}>
                {props.icon}
            </StepIconRoot>
        );
    }

    return (
        <Stepper activeStep={activeStep} connector={<StepConnector />} sx={{ width: width }} alternativeLabel>
            {steps.map((label, i) => (
                <Step key={`step-${i}`} sx={{ px: 0 }}>
                    <StepLabel sx={{ ".MuiStepLabel-iconContainer": { px: 0 } }} StepIconComponent={StepIcon}>{label}</StepLabel>
                </Step>
            ))}
        </Stepper>
    )
}

const StepConnector = styled(MuiStepConnector)(({ theme }) => ({
    [`&.${stepConnectorClasses.active}`]: {
        [`& .${stepConnectorClasses.line}`]: {
            borderColor: "#CDB3FF",
        },
    },
    [`&.${stepConnectorClasses.completed}`]: {
        [`& .${stepConnectorClasses.line}`]: {
            borderColor: "#CDB3FF",
        },
    },
    [`& .${stepConnectorClasses.line}`]: {
        borderTopWidth: 2,
    },
    [`&.${stepConnectorClasses.alternativeLabel}`]: {
        top: 14,
        left: "calc(-50%)",
        right: "calc(50%)",
    }
}));

const StepIconRoot = styled("div")<{
    ownerState: { completed?: boolean; active?: boolean };
}>(({ theme, ownerState }) => ({
    backgroundColor: ownerState.completed === true ? "#CDB3FF" : ownerState.active === true ? "#894DFE" : theme.palette.grey[400],
    zIndex: 1,
    color: "white",
    width: 30,
    height: 30,
    display: "flex",
    borderRadius: "50%",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "20px",
    fontWeight: 700,
    padding: 0,
}));

export default AppStepper;