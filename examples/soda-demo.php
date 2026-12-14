<?php

use Cosmira\Soda\Config\Soda;
use Cosmira\Soda\Rules\Architecture\NoModeParameters;
use Cosmira\Soda\Rules\Complexity\NoAssignmentInCondition;
use Cosmira\Soda\Rules\Complexity\NoElseBranches;
use Cosmira\Soda\Rules\Complexity\NoIdenticalBranches;
use Cosmira\Soda\Rules\Complexity\NoReturnInFinally;
use Cosmira\Soda\Rules\Design\RepeatedForeignStateDecision;

return Soda::configure()
    ->withPaths(['src/'])
    ->with([
        new NoReturnInFinally,
        new NoAssignmentInCondition,
        new NoIdenticalBranches,
        new NoModeParameters,
        new NoElseBranches,
        new RepeatedForeignStateDecision,
    ]);
